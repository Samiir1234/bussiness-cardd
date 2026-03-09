import React, { useState } from 'react';
import { StyleSheet, Text, View, Image, ScrollView, SafeAreaView, Dimensions, TouchableOpacity, Share, Alert, Linking, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import * as Contacts from 'expo-contacts';
import * as Sharing from 'expo-sharing';
import { supabase } from './supabase';

const { width } = Dimensions.get('window');

const App = () => {
  const userData = {
    name: 'Mohamed Ahmed',
    role: 'Software Engineering | Web Developer',
    company: 'Alpha Stack',
    bio: `I am a Software Engineer specializing in building websites that simplify business operations. I connect businesses with beautiful websites and develop complex systems. My goal is to create high-quality systems and websites that solve everyday problems, ensuring that each solution is secure and scalable for the future.`,
    phone: '+25263-3389040',
    email: 'mufaza349@gmail.com',
    website: 'https://my-personal-delta.vercel.app/'
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check my contact ${userData.website}`,
      });
    } catch (error) {
      Alert.alert('Error', 'Unable to share business card.');
    }
  };

  const [isSaving, setIsSaving] = useState(false);

  const generateVCard = () => {
    return [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${userData.name}`,
      `ORG:${userData.company}`,
      `TITLE:${userData.role}`,
      `TEL;TYPE=CELL:${userData.phone}`,
      `EMAIL;TYPE=WORK:${userData.email}`,
      `URL:${userData.website}`,
      'END:VCARD'
    ].join('\r\n');
  };

  const handleSaveContact = async () => {
    if (isSaving) return;
    setIsSaving(true);

    try {
      // 1. Handle Web Platform (vCard Download)
      if (Platform.OS === 'web') {
        const vCardData = generateVCard();
        const blob = new Blob([vCardData], { type: 'text/vcard' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${userData.name.replace(/\s+/g, '_')}.vcf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        // Sync to Supabase even on web
        syncToSupabase();

        Alert.alert('Success ✅', 'Contact file (.vcf) downloaded! Open it to save to your contacts.');
        setIsSaving(false);
        return;
      }

      // 2. Request Permissions (Mobile only)
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'You need to allow contacts permission in order to save the business card to your phone.');
        setIsSaving(false);
        return;
      }

      // 3. Prepare Contact Data
      const contact = {
        [Contacts.Fields.FirstName]: userData.name.split(' ')[0],
        [Contacts.Fields.LastName]: userData.name.split(' ').slice(1).join(' '),
        [Contacts.Fields.PhoneNumbers]: [{ label: 'mobile', number: userData.phone }],
        [Contacts.Fields.Emails]: [{ label: 'work', email: userData.email }],
        [Contacts.Fields.Company]: userData.company,
        [Contacts.Fields.JobTitle]: userData.role,
      };

      // 4. Add Contact to Phone
      const contactId = await Contacts.addContactAsync(contact);

      if (contactId) {
        Alert.alert('Success ✅', `${userData.name} has been added to your contacts!`);
        syncToSupabase();
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const syncToSupabase = () => {
    supabase.from('contacts').insert([
      {
        name: userData.name,
        phone: userData.phone,
        email: userData.email
      }
    ]).then(({ error }) => {
      if (error) console.log('Sync Error:', error.message);
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <View style={styles.cardContainer}>
          {/* Main Card */}
          <View style={styles.card}>
            {/* Header Section */}
            <LinearGradient
              colors={['#7C3AED', '#5B21B6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.header}
            >
              <View style={styles.headerContent}>
                <View style={styles.logoContainer}>
                  <MaterialCommunityIcons name="lightning-bolt" size={24} color="rgba(255, 255, 255, 0.4)" />
                </View>

                <View style={styles.nameSection}>
                  <Text style={styles.name} numberOfLines={1}>
                    {userData.name} <Text style={styles.titleSuffix}>{userData.title}</Text>
                  </Text>
                  <Text style={styles.role}>{userData.role}</Text>
                  <Text style={styles.companyHeader}>{userData.company}</Text>
                </View>
              </View>

              <View style={styles.angleDecoration} />
            </LinearGradient>

            {/* Profile Image */}
            <View style={styles.imageWrapper}>
              <View style={styles.imageBorder}>
                <Image
                  source={require('./assets/profile.jpg')}
                  style={styles.profileImage}
                  resizeMode="cover"
                />
              </View>
            </View>

            {/* Body Section */}
            <View style={styles.body}>
              <View style={styles.aboutSection}>
                <Text style={styles.sectionTitle}>About Me</Text>
                <Text style={styles.bioText}>
                  {userData.bio}
                </Text>
              </View>

              {/* Contact List */}
              <View style={styles.contactContainer}>
                <ContactItem
                  icon="business"
                  text={userData.company}
                  color="#7C3AED"
                />
                <ContactItem
                  icon="call"
                  text={userData.phone}
                  color="#7C3AED"
                  onPress={() => Linking.openURL(`tel:${userData.phone}`)}
                />
                <ContactItem
                  icon="mail"
                  text={userData.email}
                  color="#7C3AED"
                  onPress={() => Linking.openURL(`mailto:${userData.email}`)}
                />
                <ContactItem
                  icon="globe"
                  text={userData.website}
                  color="#7C3AED"
                  onPress={() => Linking.openURL(userData.website)}
                />
              </View>
            </View>

            <View style={styles.bottomBar} />
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles.actionButton}
              onPress={handleShare}
            >
              <Ionicons name="share-outline" size={18} color="#7C3AED" />
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.actionButton, styles.primaryButton, isSaving && { opacity: 0.7 }]}
              onPress={handleSaveContact}
              disabled={isSaving}
            >
              <Ionicons name="download-outline" size={18} color="#FFF" />
              <Text style={[styles.actionText, styles.primaryActionText]}>
                {isSaving ? 'Saving...' : 'Save Contact'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const ContactItem = ({ icon, text, color, onPress }) => (
  <TouchableOpacity
    activeOpacity={onPress ? 0.6 : 1}
    onPress={onPress}
    style={styles.contactItem}
  >
    <View style={[styles.iconContainer, { backgroundColor: color + '15' }]}>
      <Ionicons name={icon} size={16} color={color} />
    </View>
    <Text style={styles.contactText} numberOfLines={1}>{text}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingVertical: 10,
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
  },
  cardContainer: {
    width: width * 0.92,
    alignItems: 'center',
    paddingBottom: 20, // Bottom breathing room
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
    overflow: 'hidden',
  },
  header: {
    height: 180,
    padding: 18,
    paddingTop: 24,
    position: 'relative',
  },
  headerContent: {
    flex: 1,
    zIndex: 2,
  },
  logoContainer: {
    marginBottom: 8,
  },
  nameSection: {
    marginTop: 0,
  },
  name: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  titleSuffix: {
    fontSize: 10,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  role: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 1)',
    marginTop: 2,
    fontWeight: '600',
  },
  companyHeader: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 1,
  },
  angleDecoration: {
    position: 'absolute',
    bottom: -35,
    left: -20,
    right: -20,
    height: 70,
    backgroundColor: '#FFF',
    transform: [{ rotate: '-7deg' }],
    zIndex: 1,
  },
  imageWrapper: {
    position: 'absolute',
    top: 100,
    right: 18,
    zIndex: 10,
  },
  imageBorder: {
    padding: 3,
    backgroundColor: '#FFF',
    borderRadius: 55,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  profileImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#F3F4F6',
  },
  body: {
    paddingTop: 30,
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  aboutSection: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  bioText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#64748B',
    textAlign: 'left',
  },
  contactContainer: {
    marginTop: 4,
    gap: 6,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
  },
  bottomBar: {
    height: 10,
    backgroundColor: '#F1F5F9',
  },
  actionsContainer: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 10,
    width: '100%',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryButton: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
    flex: 1.4,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  primaryActionText: {
    color: '#FFFFFF',
  },
});

export default App;
