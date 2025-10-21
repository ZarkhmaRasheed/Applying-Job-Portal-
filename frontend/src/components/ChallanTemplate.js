

import React from 'react';
import { Page, Document, View, Text, Image, StyleSheet } from '@react-pdf/renderer';

// Import the logo (adjust the path as needed)
const logo = require('../assets/images/logo.png');

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
  },
  header: {
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 'bold',
    textDecoration: 'underline',
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 5,
  },
  value: {
    fontSize: 12,
    marginBottom: 5,
    borderBottom: '1px solid #000',
    paddingBottom: 3,
  },
  divider: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
  },
  scissorLine: {
    borderTop: '1px dashed #000',
    width: '100%',
    position: 'relative',
  },
  scissors: {
    position: 'absolute',
    left: '50%',
    top: -8,
    transform: 'translateX(-50%)',
    fontSize: 16,
  },
  copyLabel: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    backgroundColor: '#f0f0f0',
    padding: 5,
  },
  footer: {
    marginTop: 10,
    fontSize: 10,
    textAlign: 'center',
  },
  bankInfo: {
    marginTop: 10,
    paddingTop: 5,
  },
  logoContainer: {
    flexDirection: 'column',
    justifyContent: 'left',
    alignItems: 'flex-start',
    marginBottom: 10,
    
  },
  logo: {
    width: 100,
    height: 100,
  },
  govtText: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: 5,
  },
});

const ChallanTemplate = ({ data }) => {
  const currentDate = new Date().toLocaleDateString();

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* First Copy (Bank Copy) */}
        <View style={styles.section}>
          <View style={styles.logoContainer}>
            <Image style={styles.logo} src={logo} />
          </View>
          <Text style={styles.copyLabel}>BANK COPY</Text>
          <Text style={styles.header}>PAYMENT CHALLAN</Text>
          
          <Text style={styles.label}>User Name:</Text>
          <Text style={styles.value}>{data.userName}</Text>
          
          <Text style={styles.label}>User CNIC:</Text>
          <Text style={styles.value}>{data.userCNIC}</Text>
          
          <Text style={styles.label}>Fee Amount (PKR):</Text>
          <Text style={styles.value}>{data.feeAmount}</Text>
          
          <View style={styles.bankInfo}>
            <Text style={styles.label}>Bank Name:</Text>
            <Text style={styles.value}>{data.bankName}</Text>
          </View>
          
          <Text style={styles.footer}>Generated on: {currentDate}</Text>
        </View>

        {/* First Scissor Divider */}
        <View style={styles.divider}>
          <View style={styles.scissorLine}>
            <Text style={styles.scissors}>✄</Text>
          </View>
        </View>

        {/* Second Copy (User Copy) */}
        <View style={styles.section}>
          <View style={styles.logoContainer}>
            <Image style={styles.logo} src={logo} />
          </View>
          <Text style={styles.copyLabel}>USER COPY</Text>
          <Text style={styles.header}>PAYMENT CHALLAN</Text>
          
          <Text style={styles.label}>User Name:</Text>
          <Text style={styles.value}>{data.userName}</Text>
          
          <Text style={styles.label}>User CNIC:</Text>
          <Text style={styles.value}>{data.userCNIC}</Text>
          
          <Text style={styles.label}>Fee Amount (PKR):</Text>
          <Text style={styles.value}>{data.feeAmount}</Text>
          
          <View style={styles.bankInfo}>
            <Text style={styles.label}>Bank Name:</Text>
            <Text style={styles.value}>{data.bankName}</Text>
          </View>
          
          <Text style={styles.footer}>Generated on: {currentDate}</Text>
        </View>

        {/* Second Scissor Divider */}
        <View style={styles.divider}>
          <View style={styles.scissorLine}>
            <Text style={styles.scissors}>✄</Text>
          </View>
        </View>

        {/* Third Copy (PEIMA Copy) */}
        <View style={styles.section}>
          <View style={styles.logoContainer}>
            <Image style={styles.logo} src={logo} />
          </View>
          <Text style={styles.copyLabel}>PEIMA COPY</Text>
          <Text style={styles.header}>PAYMENT CHALLAN</Text>
          
          <Text style={styles.label}>User Name:</Text>
          <Text style={styles.value}>{data.userName}</Text>
          
          <Text style={styles.label}>User CNIC:</Text>
          <Text style={styles.value}>{data.userCNIC}</Text>
          
          <Text style={styles.label}>Fee Amount (PKR):</Text>
          <Text style={styles.value}>{data.feeAmount}</Text>
          
          <View style={styles.bankInfo}>
            <Text style={styles.label}>Bank Name:</Text>
            <Text style={styles.value}>{data.bankName}</Text>
          </View>
          
          <Text style={styles.footer}>Generated on: {currentDate}</Text>
        </View>
      </Page>
    </Document>
  );
};

export default ChallanTemplate;