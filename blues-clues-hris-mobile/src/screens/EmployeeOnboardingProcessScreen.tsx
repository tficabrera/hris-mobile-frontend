import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SafeAreaView,
  TextInput,
  useWindowDimensions,
  Image,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { Colors } from "../constants/colors";
import { Modal as RNModal } from "react-native";


type TabType = "Profile" | "Documents" | "Tasks" | "Equipment";

export function EmployeeOnboardingProcessScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const session = route.params?.session ?? { name: "Employee", email: "", role: "employee" };
  const { width } = useWindowDimensions();
  const isMobile = width < 900;

  const [activeTab, setActiveTab] = useState<TabType>("Profile");

  // Form State
  const [firstName, setFirstName] = useState("Juan");
  const [middleName, setMiddleName] = useState("Santos");
  const [lastName, setLastName] = useState("Dela Cruz");
  const [email, setEmail] = useState("juan.delacruz@company.com");
  const [phone, setPhone] = useState("+63 917 123 4567");
  const [address, setAddress] = useState("123 Makati Avenue, Makati City, Metro Manila");
  const [dob, setDob] = useState("05/15/1995");
  const [pob, setPob] = useState("Manila, Philippines");
  const [nationality, setNationality] = useState("Filipino");
  const [civilStatus, setCivilStatus] = useState("Single");

  // Emergency Contact State
  const [emerName, setEmerName] = useState("");
  const [emerRel, setEmerRel] = useState("");
  const [emerPhone, setEmerPhone] = useState("");
  const [emerEmail, setEmerEmail] = useState("");

  // Documents State
  const [documents, setDocuments] = useState([
    { id: "bir", name: "BIR 1902 / 2316", status: "Pending", fileName: "No file uploaded", required: true },
    { id: "birth", name: "Birth Certificate", status: "Pending", fileName: "No file uploaded", required: true },
    { id: "id", name: "1 Government Valid ID", status: "Pending", fileName: "No file uploaded", required: true },
    { id: "nbi", name: "NBI Clearance", status: "Pending", fileName: "No file uploaded", required: true },
    { id: "medical", name: "Medical Exam Results", status: "Pending", fileName: "No file uploaded", required: true },
    { id: "diploma", name: "Diploma / TOR", status: "Pending", fileName: "No file uploaded", required: false },
  ]);

  // Tasks State
  const [onboardingTasks, setOnboardingTasks] = useState([
    {
      id: "handbook",
      name: "Review Employee Handbook",
      description: "Read and acknowledge the employee handbook and company policies",
      status: "Pending",
      required: true,
    },
    {
      id: "conduct",
      name: "Sign Code of Conduct",
      description: "Review and sign the company code of conduct agreement",
      status: "Pending",
      required: true,
    },
  ]);

  const [handbookModalVisible, setHandbookModalVisible] = useState(false);
  const [handbookScrolled, setHandbookScrolled] = useState(false);
  const [conductModalVisible, setConductModalVisible] = useState(false);

  const [equipmentList, setEquipmentList] = useState([
    {
      id: "laptop",
      name: "Laptop Computer",
      description: "Select your preferred laptop model for work",
      deliveryMethod: "-",
      status: "Issued",
      proofFileName: null as string | null,
      required: true,
      requested: true,
    },
    {
      id: "monitor",
      name: "External Monitor",
      description: "Request additional monitors for your workstation",
      deliveryMethod: "-",
      status: "Pending",
      proofFileName: null as string | null,
      required: false,
      requested: false,
    },
    {
      id: "headset",
      name: "Headset",
      description: "Noise-canceling headset for meetings and calls",
      deliveryMethod: "-",
      status: "Pending",
      proofFileName: null as string | null,
      required: true,
      requested: false,
    },
  ]);

  const [sampleModalVisible, setSampleModalVisible] = useState(false);
  const [deliveryModalVisible, setDeliveryModalVisible] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<"office" | "delivery">("office");
  const [deliveryAddress, setDeliveryAddress] = useState("");

  const [selectedDocForSample, setSelectedDocForSample] = useState<string | null>(null);

  const handleUpload = async (docId: string) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setDocuments(prev => prev.map(doc => 
          doc.id === docId 
            ? { ...doc, status: "Submitted", fileName: result.assets[0].name } 
            : doc
        ));
      }
    } catch (error) {
      console.log("Error picking document:", error);
    }
  };

  const openSample = (docName: string) => {
    setSelectedDocForSample(docName);
    setSampleModalVisible(true);
  };

  const handleCompleteTask = (taskId: string) => {
    setOnboardingTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, status: "Completed" } 
        : task
    ));
    if (taskId === "handbook") setHandbookModalVisible(false);
    if (taskId === "conduct") setConductModalVisible(false);
  };

  const handleUploadEquipment = async (eqId: string) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled) {
        setEquipmentList(prev => prev.map(eq => 
          eq.id === eqId 
            ? { ...eq, status: "Submitted", proofFileName: result.assets[0].name } 
            : eq
        ));
      }
    } catch (error) {
      console.log("Error picking document:", error);
    }
  };

  const handleToggleEquipmentRequest = (eqId: string) => {
    setEquipmentList(prev => prev.map(eq => 
      eq.id === eqId ? { ...eq, requested: !eq.requested } : eq
    ));
  };

  const handleSubmitEquipment = () => {
    setEquipmentList(prev => prev.map(eq => {
      if (eq.requested && eq.status === "Pending" && eq.deliveryMethod === "-") {
        return { 
          ...eq, 
          deliveryMethod: deliveryMethod === "office" ? "Claim in Office" : "Request Delivery"
        };
      }
      return eq;
    }));
    setDeliveryModalVisible(false);
  };

  const getStatusStyle = (status: string) => {

    switch (status) {
      case "Submitted": return styles.statusSubmitted;
      case "Approved": return styles.statusApproved;
      default: return styles.statusPending;
    }
  };



  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: "Profile", label: "Profile", icon: "person-outline" },
    { id: "Documents", label: "Documents", icon: "document-text-outline" },
    { id: "Tasks", label: "Tasks", icon: "checkbox-outline" },
    { id: "Equipment", label: "Equipment", icon: "briefcase-outline" },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <MobileRoleMenu
        role="employee"
        userName={session.name}
        email={session.email}
        activeScreen="Onboarding"
        navigation={navigation}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Employee Onboarding</Text>

        {/* Header Cards */}
        <View style={styles.headerCards}>
          <View style={styles.headerCard}>
            <Text style={styles.headerCardLabel}>ROLE</Text>
            <Text style={styles.headerCardValue}>Software Engineer • Engineering</Text>
          </View>
          <View style={styles.headerCard}>
            <Text style={styles.headerCardLabel}>DEADLINE</Text>
            <View style={styles.deadlineRow}>
              <Ionicons name="time-outline" size={18} color={Colors.textMuted} />
              <Text style={styles.headerCardValue}> 4/14/2026</Text>
            </View>
          </View>
        </View>

        {/* Overall Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <Text style={styles.cardTitle}>Overall Progress</Text>
            <View style={styles.progressBadge}>
              <Text style={styles.progressBadgeText}>0% Complete</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: "0%" }]} />
          </View>

          <View style={styles.progressLegend}>
            <View style={styles.legendItem}>
              <Ionicons name="checkmark-circle-outline" size={16} color={Colors.success} />
              <Text style={styles.legendText}> 0 approved</Text>
            </View>
            <View style={styles.legendItem}>
              <Ionicons name="time-outline" size={16} color={Colors.warning} />
              <Text style={styles.legendText}> 0 under review</Text>
            </View>
            <View style={styles.legendItem}>
              <Ionicons name="alert-circle-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.legendText}> 11 remaining</Text>
            </View>
          </View>
        </View>

        {/* Checklist Section */}
        <View style={styles.checklistCard}>
          <Text style={styles.cardTitle}>Onboarding Checklist</Text>
          <Text style={styles.cardSubtitle}>Complete all required sections below</Text>

          {/* Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar}>
            {tabs.map((tab) => (
              <Pressable
                key={tab.id}
                style={[styles.tabItem, activeTab === tab.id && styles.tabItemActive]}
                onPress={() => setActiveTab(tab.id)}
              >
                <Ionicons
                  name={tab.icon}
                  size={18}
                  color={activeTab === tab.id ? Colors.primary : Colors.textMuted}
                />
                <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Tab Content: Profile */}
          {activeTab === "Profile" && (
            <View style={styles.tabContent}>
              <View style={styles.contentHeader}>
                <View>
                  <Text style={styles.contentTitle}>Create Your Profile</Text>
                  <Text style={styles.contentSubtitle}>Complete your profile information</Text>
                </View>
                <View style={[styles.statusBadge, styles.statusIncomplete]}>
                  <Ionicons name="alert-circle-outline" size={12} color={Colors.textMuted} />
                  <Text style={styles.statusText}> Incomplete</Text>
                </View>
              </View>

              <View style={styles.formSection}>
                <Text style={styles.sectionHeader}>Personal Information</Text>
                <Text style={styles.sectionSubtitle}>Enter your complete personal details</Text>

                <View style={styles.formGrid}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>First Name *</Text>
                    <TextInput style={styles.input} value={firstName} onChangeText={setFirstName} />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Middle Name</Text>
                    <TextInput style={styles.input} value={middleName} onChangeText={setMiddleName} />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Last Name *</Text>
                    <TextInput style={styles.input} value={lastName} onChangeText={setLastName} />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Email Address *</Text>
                    <TextInput
                      style={styles.input}
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Phone Number *</Text>
                    <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                  </View>

                  <View style={styles.inputGroupFull}>
                    <Text style={styles.label}>Complete Address *</Text>
                    <TextInput style={styles.input} value={address} onChangeText={setAddress} multiline />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Date of Birth</Text>
                    <View style={styles.pickerInput}>
                      <TextInput style={styles.pickerText} value={dob} onChangeText={setDob} />
                      <Ionicons name="calendar-outline" size={18} color={Colors.textMuted} />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Place of Birth</Text>
                    <TextInput style={styles.input} value={pob} onChangeText={setPob} />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Nationality</Text>
                    <TextInput style={styles.input} value={nationality} onChangeText={setNationality} />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Civil Status</Text>
                    <View style={styles.pickerInput}>
                      <Text style={styles.pickerText}>{civilStatus}</Text>
                      <Ionicons name="chevron-down" size={18} color={Colors.textMuted} />
                    </View>
                  </View>
                </View>

                {/* Emergency Contact Information */}
                <View style={{ marginTop: 24, padding: 24, borderWidth: 1, borderColor: Colors.border, borderRadius: 12 }}>
                  <Text style={styles.sectionHeader}>Emergency Contact Information</Text>
                  <Text style={styles.sectionSubtitle}>Enter your emergency contact details</Text>

                  <View style={styles.formGrid}>
                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Name *</Text>
                      <TextInput style={styles.input} value={emerName} onChangeText={setEmerName} />
                    </View>

                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Relationship *</Text>
                      <TextInput style={styles.input} value={emerRel} onChangeText={setEmerRel} />
                    </View>

                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Phone Number *</Text>
                      <TextInput style={styles.input} value={emerPhone} onChangeText={setEmerPhone} keyboardType="phone-pad" />
                    </View>

                    <View style={styles.inputGroupFull}>
                      <Text style={styles.label}>Email Address</Text>
                      <TextInput 
                        style={styles.input} 
                        value={emerEmail} 
                        onChangeText={setEmerEmail} 
                        keyboardType="email-address" 
                      />
                    </View>
                  </View>
                </View>

                <Pressable style={styles.saveButton}>
                  <Text style={styles.saveButtonText}>Save Profile Information</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Tab Content: Documents */}
          {activeTab === "Documents" && (
            <View style={styles.tabContent}>
              <View style={styles.contentHeader}>
                <View>
                  <Text style={styles.contentTitle}>Required Documents</Text>
                  <Text style={styles.contentSubtitle}>Upload your documents for validation</Text>
                </View>
              </View>

              <View style={styles.docList}>
                {documents.map((doc) => (
                  <View key={doc.id} style={styles.docRow}>
                    <View style={styles.docInfo}>
                      <Text style={styles.docName}>
                        {doc.name}
                        {doc.required && <Text style={styles.requiredStar}> *</Text>}
                      </Text>
                      <Text style={styles.fileName} numberOfLines={1}>
                        {doc.fileName}
                      </Text>
                    </View>

                    <View style={styles.docActions}>
                      <View style={[styles.statusBadge, getStatusStyle(doc.status)]}>
                        <Ionicons 
                          name={doc.status === "Pending" ? "time-outline" : "checkmark-circle-outline"} 
                          size={12} 
                          color={doc.status === "Pending" ? Colors.textMuted : Colors.success} 
                        />
                        <Text style={styles.statusText}> {doc.status}</Text>
                      </View>

                      <Pressable 
                        style={styles.uploadIconButton} 
                        onPress={() => handleUpload(doc.id)}
                      >
                        <Ionicons name="cloud-upload-outline" size={20} color={Colors.primary} />
                        <Text style={styles.uploadBtnText}>Upload</Text>
                      </Pressable>

                      <Pressable 
                        style={styles.moreButton} 
                        onPress={() => openSample(doc.name)}
                      >
                        <Ionicons name="ellipsis-vertical" size={18} color={Colors.textMuted} />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>

              {/* Remarks & Feedback */}
              <View style={styles.remarksCard}>
                <View style={styles.remarksHeader}>
                  <Ionicons name="chatbox-outline" size={18} color={Colors.textMuted} />
                  <Text style={styles.remarksTitle}>Remarks & Feedback</Text>
                </View>
                
                <View style={styles.feedbackItem}>
                  <View style={styles.feedbackTop}>
                    <Text style={styles.feedbackAuthor}>HR Onboarding Officer</Text>
                    <View style={styles.feedbackTag}>
                      <Text style={styles.feedbackTagText}>Documents</Text>
                    </View>
                    <Text style={styles.feedbackTime}>3/20/2026, 10:30:00 AM</Text>
                  </View>
                  <Text style={styles.feedbackText}>
                    Please ensure the BIR form is properly filled out and signed.
                  </Text>
                </View>
              </View>

              <View style={styles.requirementsFooter}>
                <Text style={styles.requirementsText}>
                  File Requirements: PDF format only. Maximum file size: 10MB. Only one file per document.
                </Text>
              </View>
            </View>
          )}

          {/* Tab Content: Tasks */}
          {activeTab === "Tasks" && (
            <View style={styles.tabContent}>
              <View style={styles.taskList}>
                {onboardingTasks.map((task) => (
                  <View key={task.id} style={styles.taskCard}>
                    <View style={styles.taskHeader}>
                      <View style={styles.taskNameContainer}>
                        <Text style={styles.taskName}>
                          {task.name}
                          {task.required && <Text style={styles.requiredStar}> *</Text>}
                        </Text>
                        <View style={[styles.statusBadge, task.status === "Completed" ? styles.statusSubmitted : styles.statusPending]}>
                          <Ionicons 
                            name={task.status === "Completed" ? "checkmark-circle-outline" : "time-outline"} 
                            size={10} 
                            color={task.status === "Completed" ? Colors.success : Colors.textMuted} 
                          />
                          <Text style={styles.statusText}> {task.status}</Text>
                        </View>
                      </View>
                    </View>

                    <Text style={styles.taskDesc}>{task.description}</Text>

                    {task.status === "Pending" && (
                      <Pressable 
                        style={[styles.taskActionBtn, { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary }]}
                        onPress={() => {
                          if (task.id === "handbook") setHandbookModalVisible(true);
                          if (task.id === "conduct") setConductModalVisible(true);
                        }}
                      >
                        <Text style={[styles.taskActionBtnText, { color: "#FFFFFF" }]}>{task.name}</Text>
                      </Pressable>
                    )}
                  </View>
                ))}
              </View>

              {/* Remarks & Feedback */}
              <View style={styles.remarksCard}>
                <View style={styles.remarksHeader}>
                  <Ionicons name="chatbox-outline" size={18} color={Colors.textMuted} />
                  <Text style={styles.remarksTitle}>Remarks & Feedback</Text>
                </View>
                
                <View style={styles.feedbackItem}>
                  <View style={styles.feedbackTop}>
                    <Text style={styles.feedbackAuthor}>HR Onboarding Officer</Text>
                    <View style={[styles.feedbackTag, { backgroundColor: Colors.primaryLight }]}>
                      <Text style={[styles.feedbackTagText, { color: Colors.primary }]}>Tasks</Text>
                    </View>
                    <Text style={styles.feedbackTime}>3/21/2026, 11:00:00 AM</Text>
                  </View>
                  <Text style={styles.feedbackText}>
                    Please ensure you read the entire handbook before acknowledging.
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Tab Content: Equipment */}
          {activeTab === "Equipment" && (
            <View style={styles.tabContent}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
                <View style={[styles.tableContainer, { minWidth: 960 }]}>
                  <View style={styles.tableRowHeader}>
                    <View style={[styles.tableCell, { width: 80 }]}><Text style={styles.tableCellHeader}>Request</Text></View>
                    <View style={[styles.tableCell, { width: 160 }]}><Text style={styles.tableCellHeader}>Equipment</Text></View>
                    <View style={[styles.tableCell, { width: 260 }]}><Text style={styles.tableCellHeader}>Description</Text></View>
                    <View style={[styles.tableCell, { width: 140 }]}><Text style={styles.tableCellHeader}>Delivery Method</Text></View>
                    <View style={[styles.tableCell, { width: 100 }]}><Text style={styles.tableCellHeader}>Status</Text></View>
                    <View style={[styles.tableCell, { width: 140 }]}><Text style={styles.tableCellHeader}>Proof of Receipt</Text></View>
                    <View style={[styles.tableCell, { width: 80 }]}><Text style={styles.tableCellHeader}>Actions</Text></View>
                  </View>

                  {equipmentList.map((eq, index) => (
                    <View key={eq.id} style={[styles.tableRow, index === equipmentList.length - 1 && styles.tableRowLast]}>
                      <View style={[styles.tableCell, { width: 80 }]}>
                        {eq.status !== "Pending" || eq.deliveryMethod !== "-" ? (
                          <View style={{ padding: 4 }}>
                            {eq.requested && <Ionicons name="checkmark-circle-outline" size={20} color={Colors.success} />}
                          </View>
                        ) : (
                          <Pressable onPress={() => handleToggleEquipmentRequest(eq.id)} style={{ padding: 4 }}>
                            <Ionicons 
                              name={eq.requested ? "checkbox" : "square-outline"} 
                              size={20} 
                              color={eq.requested ? "#0F172A" : Colors.borderMuted} 
                            />
                          </Pressable>
                        )}
                      </View>
                      
                      <View style={[styles.tableCell, { width: 160 }]}>
                        <Text style={styles.eqName}>
                          {eq.name}
                          {eq.required && <Text style={styles.requiredStar}> *</Text>}
                        </Text>
                      </View>

                      <View style={[styles.tableCell, { width: 260 }]}>
                        <Text style={styles.eqDesc}>{eq.description}</Text>
                      </View>

                      <View style={[styles.tableCell, { width: 140 }]}>
                        <Text style={styles.eqText}>{eq.deliveryMethod}</Text>
                      </View>

                      <View style={[styles.tableCell, { width: 100 }]}>
                        <View style={[
                          styles.statusBadge, 
                          eq.status === "Issued" ? { backgroundColor: '#F3E8FF', borderColor: '#D8B4FE', alignSelf: 'flex-start' } : 
                          eq.status === "Submitted" ? { ...styles.statusSubmitted, alignSelf: 'flex-start' } : 
                          { ...styles.statusPending, alignSelf: 'flex-start' }
                        ]}>
                          <Ionicons 
                            name={eq.status === "Issued" ? "information-circle-outline" : "alert-circle-outline"} 
                            size={12} 
                            color={eq.status === "Issued" ? '#9333EA' : eq.status === "Submitted" ? Colors.success : Colors.textMuted} 
                          />
                          <Text style={[styles.statusText, eq.status === "Issued" && { color: '#9333EA' }]}> {eq.status}</Text>
                        </View>
                      </View>

                      <View style={[styles.tableCell, { width: 140 }]}>
                        {eq.status === "Issued" ? (
                          <Pressable style={styles.uploadBtnOutline} onPress={() => handleUploadEquipment(eq.id)}>
                            <Ionicons name="cloud-upload-outline" size={14} color={Colors.textPrimary} />
                            <Text style={styles.uploadBtnOutlineText}>Upload</Text>
                          </Pressable>
                        ) : eq.proofFileName ? (
                          <Text style={styles.fileNameText} numberOfLines={1}>{eq.proofFileName}</Text>
                        ) : (
                          <Text style={styles.eqText}>-</Text>
                        )}
                      </View>

                      <View style={[styles.tableCell, { width: 80 }]}>
                      </View>
                    </View>
                  ))}
                </View>
              </ScrollView>

              {/* Selected Items Action Bar */}
              {(() => {
                const selectedPendingEquipmentCount = equipmentList.filter(eq => eq.requested && eq.status === "Pending" && eq.deliveryMethod === "-").length;
                if (selectedPendingEquipmentCount === 0) return null;
                return (
                  <View style={styles.selectedItemsBar}>
                    <View style={styles.selectedItemsLeft}>
                      <Ionicons name="checkmark-circle-outline" size={24} color="#3B82F6" />
                      <View style={{ flexShrink: 1 }}>
                        <Text style={styles.selectedItemsTitle}>{selectedPendingEquipmentCount} items selected</Text>
                        <Text style={styles.selectedItemsSubtitle}>Submit your equipment requests to continue</Text>
                      </View>
                    </View>
                    <Pressable style={styles.submitSelectionBtn} onPress={() => setDeliveryModalVisible(true)}>
                      <Text style={styles.submitSelectionBtnText}>Submit Selected</Text>
                    </Pressable>
                  </View>
                );
              })()}

              {/* Remarks & Feedback */}
              <View style={styles.remarksCard}>
                <View style={styles.remarksHeader}>
                  <Ionicons name="chatbox-outline" size={18} color={Colors.textMuted} />
                  <Text style={styles.remarksTitle}>Remarks & Feedback</Text>
                </View>
                
                <View style={[styles.feedbackItem, { backgroundColor: 'transparent', borderWidth: 0, paddingLeft: 0, paddingBottom: 0 }]}>
                  <View style={styles.feedbackTop}>
                    <Text style={styles.feedbackAuthor}>HR Onboarding Officer</Text>
                    <View style={[styles.feedbackTag, { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0' }]}>
                      <Text style={[styles.feedbackTagText, { color: '#0F172A' }]}>Equipment</Text>
                    </View>
                    <Text style={styles.feedbackTime}>3/21/2026, 2:00:00 PM</Text>
                  </View>
                  <Text style={styles.feedbackText}>
                    Your laptop has been issued. Please upload proof of receipt and confirm once received.
                  </Text>
                </View>
              </View>

              <View style={[styles.requirementsFooter, { flexDirection: 'row' }]}>
                <Text style={styles.noteTextStrong}>Note: </Text>
                <Text style={[styles.noteText, { flex: 1, marginLeft: 4 }]}>
                  When equipment status is "Issued", please upload proof of receipt (photo/document) and click "Confirm Receipt" to complete the process.
                </Text>
              </View>
            </View>
          )}

          {activeTab !== "Profile" && activeTab !== "Documents" && activeTab !== "Tasks" && activeTab !== "Equipment" && (
            <View style={styles.emptyContent}>
              <Ionicons name="construct-outline" size={48} color={Colors.border} />
              <Text style={styles.emptyText}>{activeTab} section under development</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sample Document Modal */}
      <RNModal
        visible={sampleModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSampleModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Sample Document - {selectedDocForSample}</Text>
                <Text style={styles.modalSubtitle}>View the sample document for reference</Text>
              </View>
              <Pressable onPress={() => setSampleModalVisible(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={20} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.sampleImagePlaceholder}>
              <Ionicons name="image-outline" size={60} color={Colors.border} />
              <Text style={styles.placeholderText}>Sample Image will be placed here</Text>
            </View>
          </View>
        </View>
      </RNModal>

      {/* Handbook Modal */}
      <RNModal
        visible={handbookModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setHandbookModalVisible(false)}
      >
        <View style={styles.taskModalOverlay}>
          <View style={styles.taskModalContent}>
            <View style={styles.taskModalHeader}>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.modalTitle}>Review Employee Handbook</Text>
                  <View style={styles.requiredBadge}><Text style={styles.requiredBadgeText}>Required</Text></View>
                </View>
                <Text style={styles.modalSubtitle}>Complete this task to proceed with your onboarding</Text>
              </View>
              <Pressable onPress={() => setHandbookModalVisible(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={20} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.taskModalImageContainer}>
               <View style={[styles.sampleImagePlaceholder, { height: 180, marginBottom: 0, borderStyle: 'solid', backgroundColor: '#B0C4DE', borderColor: 'transparent' }]}>
                 <Ionicons name="documents-outline" size={60} color="#FFFFFF" />
               </View>
            </View>

            <ScrollView 
              style={styles.taskModalScroll} 
              onScroll={(e) => {
                const paddingToBottom = 20;
                const isBottom = e.nativeEvent.layoutMeasurement.height + e.nativeEvent.contentOffset.y >= e.nativeEvent.contentSize.height - paddingToBottom;
                if(isBottom) setHandbookScrolled(true);
              }}
              scrollEventThrottle={16}
            >
              <Text style={styles.taskModalSectionTitle}>EMPLOYEE HANDBOOK</Text>
              <Text style={styles.taskModalText}>Welcome to our company! This handbook outlines our policies, procedures, and expectations.</Text>
              
              <Text style={styles.taskModalSectionBodyTitle}>1. CODE OF CONDUCT</Text>
              <Text style={styles.taskModalText}>All employees are expected to maintain professional behavior and treat colleagues with respect.</Text>

              <Text style={styles.taskModalSectionBodyTitle}>2. WORK HOURS</Text>
              <Text style={styles.taskModalText}>Standard work hours are 9:00 AM - 6:00 PM, Monday through Friday.</Text>

              <Text style={styles.taskModalSectionBodyTitle}>3. LEAVE POLICY</Text>
              <Text style={styles.taskModalText}>- Vacation Leave: 15 days per year{"\n"}- Sick Leave: 10 days per year{"\n"}- Emergency Leave: As needed with manager approval</Text>
              
              {!handbookScrolled && (
                <Text style={styles.taskModalScrollHint}>↓ Scroll down to continue ↓</Text>
              )}
            </ScrollView>

            <View style={styles.taskModalFooter}>
              {handbookScrolled ? (
                <View style={[styles.taskModalNotice, { backgroundColor: Colors.successLight, borderColor: Colors.success }]}>
                  <Ionicons name="checkmark-circle-outline" size={16} color={Colors.success} />
                  <Text style={[styles.taskModalNoticeText, { color: Colors.success }]}>Document fully reviewed. Click "Complete & Submit" below.</Text>
                </View>
              ) : (
                <View style={[styles.taskModalNotice, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
                  <Ionicons name="alert-circle-outline" size={16} color="#D97706" />
                  <Text style={[styles.taskModalNoticeText, { color: "#D97706" }]}>Please scroll to the bottom of the document to complete this task</Text>
                </View>
              )}
            </View>

            <View style={styles.taskModalActions}>
              <Pressable style={styles.taskModalActionBtnOutline} onPress={() => setHandbookModalVisible(false)}>
                <Text style={styles.taskModalActionBtnOutlineText}>Close</Text>
              </Pressable>
              <Pressable 
                style={[styles.taskModalActionBtnSolid, !handbookScrolled && { opacity: 0.5 }]} 
                disabled={!handbookScrolled}
                onPress={() => handleCompleteTask("handbook")}
              >
                <Text style={styles.taskModalActionBtnSolidText}>Complete & Submit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </RNModal>

      {/* Conduct Modal */}
      <RNModal
        visible={conductModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConductModalVisible(false)}
      >
        <View style={styles.taskModalOverlay}>
          <View style={styles.taskModalContent}>
            <View style={styles.taskModalHeader}>
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.modalTitle}>Sign Code of Conduct</Text>
                  <View style={styles.requiredBadge}><Text style={styles.requiredBadgeText}>Required</Text></View>
                </View>
                <Text style={styles.modalSubtitle}>Complete this task to proceed with your onboarding</Text>
              </View>
              <Pressable onPress={() => setConductModalVisible(false)} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={20} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <View style={styles.taskModalImageContainer}>
               <View style={[styles.sampleImagePlaceholder, { height: 180, marginBottom: 0, borderStyle: 'solid', backgroundColor: '#334155', borderColor: 'transparent' }]}>
                 <Text style={{color: '#fff', fontSize: 24, fontWeight: '700', letterSpacing: 4}}>CONCORDE</Text>
               </View>
            </View>

            <View style={[styles.conductBox, { marginBottom: 16 }]}>
              <Text style={styles.taskModalSectionTitle}>CODE OF CONDUCT AGREEMENT</Text>
              <Text style={styles.taskModalText}>I hereby acknowledge that I have read and understood the company's Code of Conduct.</Text>
            </View>

            <Pressable 
               style={[styles.conductBox, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}
            >
              <Text style={[styles.taskModalSectionTitle, { color: '#1E40AF' }]}>Acknowledgment Required:</Text>
              <Text style={[styles.taskModalText, { color: '#1E3A8A' }]}>By checking the completion box below, you acknowledge that you have read, understood, and agree to comply with all the terms outlined above.</Text>
            </Pressable>

            <View style={[styles.taskModalActions, { marginTop: 20 }]}>
              <Pressable style={styles.taskModalActionBtnOutline} onPress={() => setConductModalVisible(false)}>
                <Text style={styles.taskModalActionBtnOutlineText}>Close</Text>
              </Pressable>
              <Pressable 
                style={styles.taskModalActionBtnSolid} 
                onPress={() => handleCompleteTask("conduct")}
              >
                <Text style={styles.taskModalActionBtnSolidText}>I Acknowledge & Agree</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </RNModal>

      {/* Delivery Method Modal */}
      <RNModal
        visible={deliveryModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeliveryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { width: isMobile ? '90%' : 500, padding: 24 }]}>
            <View style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text style={styles.modalTitle}>Choose Delivery Method</Text>
                <Pressable onPress={() => setDeliveryModalVisible(false)} style={styles.modalCloseBtn}>
                  <Ionicons name="close" size={20} color={Colors.textSecondary} />
                </Pressable>
              </View>
              <Text style={styles.modalSubtitle}>Submitting {equipmentList.filter(eq => eq.requested && eq.status === "Pending" && eq.deliveryMethod === "-").length} items. How would you like to receive this equipment?</Text>
            </View>

            <View style={styles.deliveryOptionsContainer}>
              <Text style={styles.deliverySectionTitle}>Delivery Method</Text>

              {/* Office Option */}
              <Pressable 
                style={[
                  styles.deliveryOptionCard, 
                  deliveryMethod === "office" ? styles.deliveryOptionCardActiveBlue : styles.deliveryOptionCardInactive
                ]}
                onPress={() => setDeliveryMethod("office")}
              >
                <Ionicons 
                  name={deliveryMethod === "office" ? "radio-button-on" : "radio-button-off"} 
                  size={20} 
                  color={deliveryMethod === "office" ? "#3B82F6" : Colors.borderMuted} 
                />
                <View style={styles.deliveryOptionContent}>
                  <View style={styles.deliveryOptionTitleRow}>
                    <Ionicons 
                      name="location-outline" 
                      size={18} 
                      color="#3B82F6" 
                    />
                    <Text style={styles.deliveryOptionTitle}>Claim in Office</Text>
                  </View>
                  <Text style={styles.deliveryOptionDesc}>
                    Pick up your equipment from our office location during business hours
                  </Text>
                </View>
              </Pressable>

              {/* Delivery Option */}
              <Pressable 
                style={[
                  styles.deliveryOptionCard, 
                  deliveryMethod === "delivery" ? styles.deliveryOptionCardActiveGreen : styles.deliveryOptionCardInactive
                ]}
                onPress={() => setDeliveryMethod("delivery")}
              >
                <Ionicons 
                  name={deliveryMethod === "delivery" ? "radio-button-on" : "radio-button-off"} 
                  size={20} 
                  color={deliveryMethod === "delivery" ? "#22C55E" : Colors.borderMuted} 
                />
                <View style={styles.deliveryOptionContent}>
                  <View style={styles.deliveryOptionTitleRow}>
                    <Ionicons 
                      name="car-outline" 
                      size={18} 
                      color="#22C55E"  
                    />
                    <Text style={styles.deliveryOptionTitle}>Request Delivery</Text>
                  </View>
                  <Text style={styles.deliveryOptionDesc}>
                    Have the equipment delivered to your preferred address
                  </Text>
                </View>
              </Pressable>
            </View>

            {/* Address Input */}
            {deliveryMethod === "delivery" && (
              <View style={styles.deliveryAddressContainer}>
                <Text style={styles.deliverySectionTitle}>Delivery Address *</Text>
                <TextInput 
                  style={styles.deliveryAddressInput}
                  placeholder="Enter your complete delivery address..."
                  value={deliveryAddress}
                  onChangeText={setDeliveryAddress}
                  multiline
                />
                <Text style={styles.deliveryAddressHelper}>
                  Please provide a complete address including street, city, and postal code
                </Text>
              </View>
            )}

            <View style={styles.deliveryModalFooter}>
              <Pressable style={styles.btnOutline} onPress={() => setDeliveryModalVisible(false)}>
                <Text style={styles.btnOutlineText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.btnSolid} onPress={handleSubmitEquipment}>
                <Text style={styles.btnSolidText}>Confirm & Submit</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </RNModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgApp,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: Colors.textPrimary,
    marginBottom: 20,
  },
  headerCards: {
    flexDirection: "column",
    gap: 12,
    marginBottom: 20,
  },
  headerCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerCardLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textMuted,
    letterSpacing: 1,
    marginBottom: 4,
  },
  headerCardValue: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  deadlineRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  progressCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 20,
  },
  progressTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  progressBadge: {
    backgroundColor: Colors.bgSubtle,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  progressBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textMuted,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.bgSubtle,
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 12,
  },
  progressBar: {
    height: "100%",
    backgroundColor: Colors.primary,
  },
  progressLegend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: "500",
  },
  checklistCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardSubtitle: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 2,
    marginBottom: 16,
  },
  tabBar: {
    flexDirection: "row",
    marginBottom: 20,
    backgroundColor: Colors.bgSubtle,
    borderRadius: 12,
    padding: 4,
  },
  tabItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    marginRight: 4,
  },
  tabItemActive: {
    backgroundColor: Colors.bgCard,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textMuted,
    marginLeft: 6,
  },
  tabLabelActive: {
    color: Colors.primary,
    fontWeight: "700",
  },
  tabContent: {
    marginTop: 8,
  },
  contentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  contentSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  statusIncomplete: {
    backgroundColor: Colors.bgSubtle,
    borderColor: Colors.border,
  },
  statusPending: {
    backgroundColor: Colors.bgSubtle,
    borderColor: Colors.border,
  },
  statusSubmitted: {
    backgroundColor: Colors.successLight,
    borderColor: Colors.success,
  },
  statusApproved: {
    backgroundColor: Colors.successLight,
    borderColor: Colors.success,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.textMuted,
  },
  formSection: {
    backgroundColor: Colors.bgMuted,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
    marginBottom: 16,
  },
  formGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
  },
  inputGroup: {
    width: "100%",
    paddingHorizontal: 6,
    marginBottom: 16,
  },
  inputGroupFull: {
    width: "100%",
    paddingHorizontal: 6,
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  pickerInput: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pickerText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  emptyContent: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 12,
    textAlign: "center",
  },
  // Documents Tab Styles
  docList: {
    marginTop: 8,
  },
  docRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  docInfo: {
    flex: 1,
    paddingRight: 8,
  },
  docName: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  requiredStar: {
    color: Colors.danger,
  },
  fileName: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  docActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  uploadIconButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },
  uploadBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.primary,
  },
  moreButton: {
    padding: 4,
  },
  remarksCard: {
    marginTop: 24,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
  },
  remarksHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  remarksTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  feedbackItem: {
    backgroundColor: Colors.bgCard,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
  },
  feedbackTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    flexWrap: "wrap",
    gap: 8,
  },
  feedbackAuthor: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  feedbackTag: {
    backgroundColor: Colors.bgSubtle,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  feedbackTagText: {
    fontSize: 10,
    fontWeight: "600",
    color: Colors.textSecondary,
  },
  feedbackTime: {
    fontSize: 10,
    color: Colors.textMuted,
    flex: 1,
    textAlign: "right",
  },
  feedbackText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  requirementsFooter: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#F8FAFC",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  requirementsText: {
    fontSize: 11,
    color: "#64748B",
    fontStyle: "italic",
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    width: "100%",
    backgroundColor: Colors.bgCard,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.bgSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  sampleImagePlaceholder: {
    width: "100%",
    height: 300,
    backgroundColor: Colors.bgSubtle,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 12,
  },
  // Tasks Tab Styles
  taskList: {
    marginTop: 8,
    gap: 16,
  },
  taskCard: {
    backgroundColor: Colors.bgMuted,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  taskNameContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  taskName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  taskCheckBtn: {
    padding: 2,
  },
  taskCheckBtnActive: {
    // optional active styling
  },
  taskDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
  },
  taskActionBtn: {
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  taskActionBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.primary,
  },
  taskModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 16,
  },
  taskModalContent: {
    backgroundColor: Colors.bgApp,
    borderRadius: 16,
    padding: 20,
    maxHeight: '90%',
  },
  taskModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  requiredBadge: {
    backgroundColor: "#DC2626",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  requiredBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  taskModalImageContainer: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  taskModalScroll: {
    maxHeight: 250,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  taskModalSectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  taskModalSectionBodyTitle: {
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  taskModalText: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  taskModalScrollHint: {
    textAlign: "center",
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "600",
    marginVertical: 12,
  },
  taskModalFooter: {
    marginBottom: 16,
  },
  taskModalNotice: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderRadius: 6,
    gap: 8,
  },
  taskModalNoticeText: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },
  taskModalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  taskModalActionBtnOutline: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgCard,
  },
  taskModalActionBtnOutlineText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  taskModalActionBtnSolid: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: "#0F172A",
  },
  taskModalActionBtnSolidText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  conductBox: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 16,
  },
  tableContainer: {
    width: '100%',
    flexDirection: 'column',
    marginTop: 8,
  },
  tableRowHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tableCellHeader: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tableRowLast: {
    borderBottomWidth: 0,
  },
  tableCell: {
    justifyContent: 'center',
    paddingRight: 8,
  },
  eqName: {
    fontSize: 13,
    fontWeight: "700",
    color: Colors.textPrimary,
  },
  eqDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  eqText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  uploadBtnOutline: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
    alignSelf: 'flex-start',
  },
  uploadBtnOutlineText: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.textPrimary,
  },
  fileNameText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "500",
  },
  noteTextStrong: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  noteText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  modalHeaderRaw: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  deliveryOptionsContainer: {
    gap: 12,
  },
  deliverySectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  deliveryOptionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    gap: 12,
  },
  deliveryOptionCardInactive: {
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  deliveryOptionCardActiveBlue: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  deliveryOptionCardActiveGreen: {
    borderColor: '#22C55E',
    backgroundColor: '#F0FDF4',
  },
  deliveryOptionContent: {
    flex: 1,
  },
  deliveryOptionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  deliveryOptionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  deliveryOptionDesc: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  deliveryAddressContainer: {
    marginTop: 20,
  },
  deliveryAddressInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
    textAlignVertical: 'top',
    minHeight: 80,
  },
  deliveryAddressHelper: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 6,
  },
  deliveryModalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
  },
  btnOutline: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  btnOutlineText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  btnSolid: {
    backgroundColor: '#0F172A',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  btnSolidText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  selectedItemsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    padding: 12,
    marginVertical: 16,
  },
  selectedItemsLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 10,
  },
  selectedItemsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  selectedItemsSubtitle: {
    fontSize: 11,
    color: '#3B82F6',
    marginTop: 2,
  },
  submitSelectionBtn: {
    backgroundColor: '#0F172A',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  submitSelectionBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});


