import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  SafeAreaView,
  Modal,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { GradientHero } from "../components/GradientHero";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";

type OnboardingStatus = "Not Started" | "In Progress" | "For Review" | "Approved" | "Overdue";

type EmployeeOnboarding = {
  id: string;
  name: string;
  position: string;
  department: string;
  startDate: string;
  progress: number;
  status: OnboardingStatus;
  deadline: string;
  deadlineRelative: string;
};

const INITIAL_EMPLOYEES: EmployeeOnboarding[] = [
  {
    id: "1",
    name: "Maria Santos",
    position: "Senior Software Engineer",
    department: "Engineering",
    startDate: "3/15/2026",
    progress: 65,
    status: "In Progress",
    deadline: "3/22/2026",
    deadlineRelative: "4 days overdue",
  },
  {
    id: "2",
    name: "Juan Dela Cruz",
    position: "Product Manager",
    department: "Product",
    startDate: "3/18/2026",
    progress: 90,
    status: "For Review",
    deadline: "3/25/2026",
    deadlineRelative: "1 day overdue",
  },
  {
    id: "3",
    name: "Ana Reyes",
    position: "UX Designer",
    department: "Design",
    startDate: "3/20/2026",
    progress: 35,
    status: "In Progress",
    deadline: "3/27/2026",
    deadlineRelative: "1 day left",
  },
  {
    id: "4",
    name: "Carlos Bautista",
    position: "Marketing Specialist",
    department: "Marketing",
    startDate: "3/10/2026",
    progress: 100,
    status: "Approved",
    deadline: "3/17/2026",
    deadlineRelative: "",
  },
  {
    id: "5",
    name: "Isabella Garcia",
    position: "Data Analyst",
    department: "Analytics",
    startDate: "3/12/2026",
    progress: 40,
    status: "Overdue",
    deadline: "3/19/2026",
    deadlineRelative: "7 days overdue",
  },
  {
    id: "6",
    name: "Rafael Luna",
    position: "Software Engineer",
    department: "Engineering",
    startDate: "3/28/2026",
    progress: 0,
    status: "Not Started",
    deadline: "4/05/2026",
    deadlineRelative: "Starts in 1 day",
  },
];

const DEPARTMENTS = ["All Departments", "Engineering", "Product", "Design", "Marketing", "Analytics"];
const STATUSES = ["All Status", "Not Started", "In Progress", "For Review", "Approved", "Overdue"];

export function HROfficerOnboardingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const session = route.params?.session ?? { name: "HR Officer", email: "", role: "hr" };
  const { width } = useWindowDimensions();
  const isMobile = width < 900;

  const [employees] = useState<EmployeeOnboarding[]>(INITIAL_EMPLOYEES);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [deptFilter, setDeptFilter] = useState("All Departments");
  const [filterType, setFilterType] = useState<"status" | "dept" | null>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeOnboarding | null>(null);
  const [activeDetailTab, setActiveDetailTab] = useState("Profile");
  const [checklistData, setChecklistData] = useState<Record<string, any>>({});

  // Initialize checklist data for an employee if not exists
  const ensureChecklistInitialized = (id: string) => {
    if (checklistData[id]) return;

    const initialData: Record<string, any[]> = {
      "Documents": id === "1" ? [
        { title: "Birth Certificate (PSA)", date: "3/16/2026", status: "Approved", file: "birth_cert_santos.pdf" },
        { title: "NBI Clearance", date: "3/16/2026", status: "Approved", file: "nbi_clearance.pdf" },
        { title: "SSS E-1 Form", date: "3/19/2026", status: "For Review", file: "sss_e1.pdf", needsAction: true },
        { title: "PhilHealth Member Data Record (MDR)", date: "3/19/2026", status: "Submitted", file: "philhealth_mdr.pdf" },
        { title: "Pag-IBIG Member's Data Form (MDF)", date: "", status: "Pending", file: "" },
        { title: "BIR Form 2316 (Previous Employer)", date: "", status: "Pending", file: "" },
      ] : id === "2" ? [
        { title: "Birth Certificate (PSA)", date: "3/18/2026", status: "Approved", file: "birth_cert_delaCruz.pdf" },
        { title: "NBI Clearance", date: "3/18/2026", status: "Approved", file: "nbi_clearance.pdf" },
        { title: "SSS E-1 Form", date: "3/20/2026", status: "For Review", file: "sss_e1.pdf", needsAction: true },
        { title: "PhilHealth Member Data Record (MDR)", date: "3/20/2026", status: "For Review", file: "philhealth_mdr.pdf", needsAction: true },
        { title: "Pag-IBIG Member's Data Form (MDF)", date: "3/20/2026", status: "For Review", file: "pagibig_mdf.pdf", needsAction: true },
        { title: "BIR Form 2316 (Previous Employer)", date: "3/20/2026", status: "For Review", file: "bir_2316.pdf", needsAction: true },
      ] : [{ title: "Generic Document", date: "", status: "Pending", file: "" }],

      "Tasks": id === "1" ? [
        { title: "Complete Company Orientation", category: "Orientation", subtitle: "General walkthrough of company culture", date: "3/16/2026", status: "Approved" },
        { title: "IT Security Training", category: "Training", subtitle: "Basic security protocols", date: "3/17/2026", status: "Approved" },
        { title: "Set Up Email Signature", category: "Account", subtitle: "Standard company signature layout", date: "3/18/2026", status: "Approved" },
        { title: "Review Employee Handbook", category: "Policy", subtitle: "Core company policies and guidelines", date: "", status: "Pending" },
        { title: "Complete Benefits Enrollment", category: "Benefits", subtitle: "Health and insurance selection", date: "", status: "Pending" },
      ] : id === "2" ? [
        { title: "Complete Company Orientation", category: "Orientation", subtitle: "Watch orientation video and complete quiz", date: "3/18/2026", status: "Approved" },
        { title: "IT Security Training", category: "Training", subtitle: "Complete cybersecurity awareness module", date: "3/19/2026", status: "Approved" },
        { title: "Set Up Email Signature", category: "Account", subtitle: "Configure official email signature", date: "3/20/2026", status: "For Review", needsAction: true },
        { title: "Review Employee Handbook", category: "Policy", subtitle: "Read and acknowledge employee handbook", date: "3/20/2026", status: "For Review", needsAction: true },
        { title: "Complete Benefits Enrollment", category: "Benefits", subtitle: "Select health and insurance benefits", date: "3/20/2026", status: "For Review", needsAction: true },
      ] : [{ title: "Generic Task", category: "General", date: "", status: "Pending" }],

      "Equipment": id === "1" ? [
        { title: "MacBook Pro M3", category: "Laptop", requested: "3/15/2026", issued: "3/18/2026", status: "Approved", file: "receipt_laptop.pdf" },
        { title: "External Monitor (27\")", category: "Monitor", requested: "3/15/2026", issued: "3/19/2026", status: "For Review", file: "receipt_monitor.pdf", needsAction: true },
      ] : id === "2" ? [
        { title: "MacBook Air M2", category: "Laptop", requested: "3/18/2026", issued: "3/20/2026", status: "For Review", file: "receipt_laptop.pdf", needsAction: true },
        { title: "Wireless Mouse", category: "Accessories", requested: "3/18/2026", issued: "3/20/2026", status: "For Review", file: "receipt_mouse.pdf", needsAction: true },
      ] : [{ title: "Generic Item", category: "General", requested: "", issued: "", status: "Pending", file: "" }],

      "HR Forms": [
        { title: "Personal Information Form", subtitle: "Complete personal and emergency contact details", status: "Incomplete" },
        { title: "BIR Form 2316", subtitle: "Tax withholding information", status: "Incomplete" },
      ]
    };

    setChecklistData(prev => ({ ...prev, [id]: initialData }));
  };

  const updateItemStatus = (employeeId: string, tab: string, itemTitle: string, newStatus: string) => {
    setChecklistData(prev => {
      const empData = { ...prev[employeeId] };
      const tabData = [...empData[tab]];
      const itemIndex = tabData.findIndex(i => i.title === itemTitle);
      if (itemIndex > -1) {
        tabData[itemIndex] = { ...tabData[itemIndex], status: newStatus, needsAction: false };
        if (newStatus === "Approved") {
          tabData[itemIndex].date = new Date().toLocaleDateString();
        }
      }
      empData[tab] = tabData;
      return { ...prev, [employeeId]: empData };
    });
  };

  const getEmployeeChecklist = (id: string, tab: string) => {
    if (!checklistData[id]) {
        // This is a safety fallback, but in practice we should rely on initialized state
        ensureChecklistInitialized(id);
        return [];
    }
    return checklistData[id][tab] || [];
  };

  const getCalculatedProgress = (id: string) => {
    const tabs = ["Documents", "Tasks", "Equipment", "HR Forms"];
    let totalItems = 0;
    let completedPoints = 0;

    tabs.forEach(tab => {
      const items = getEmployeeChecklist(id, tab);
      items.forEach((item: any) => {
        totalItems++;
        if (item.status === "Approved") {
          completedPoints += 1.0;
        } else if (item.status === "For Review" || item.status === "Submitted") {
          completedPoints += 0.8; // Almost done, waiting for HR
        } else if (item.status === "Pending" || item.status === "Incomplete") {
          completedPoints += 0.1; // Started/Known but not done
        }
      });
    });

    if (totalItems === 0) return 0;
    return Math.round((completedPoints / totalItems) * 100);
  };

  // Effect to ensure all employees have initialized checklists
  useEffect(() => {
    employees.forEach(emp => ensureChecklistInitialized(emp.id));
  }, [employees]);

  const getCalculatedStatus = (id: string, initialStatus: OnboardingStatus): OnboardingStatus => {
    const progress = getCalculatedProgress(id);
    if (progress === 100) return "Approved";
    if (progress === 0) return "Not Started";
    if (initialStatus === "Overdue") return "Overdue"; // Special case to keep overdue visible if not done
    return "In Progress";
  };

  const hasItemsForReview = (id: string) => {
    const tabs = ["Documents", "Tasks", "Equipment"];
    return tabs.some(tab => getEmployeeChecklist(id, tab).some((item: any) => item.status === "For Review" || item.status === "Submitted"));
  };

  const totalCalculatedProgress = employees.reduce((acc, emp) => acc + getCalculatedProgress(emp.id), 0);
  const avgProgress = employees.length > 0 ? Math.round(totalCalculatedProgress / employees.length) : 0;
  
  const inProgressCount = employees.filter(e => {
    const status = getCalculatedStatus(e.id, e.status);
    return status === "In Progress" || status === "Overdue";
  }).length;
  
  const forReviewCount = employees.filter(e => hasItemsForReview(e.id)).length;
  const overdueCount = employees.filter(e => getCalculatedStatus(e.id, e.status) === "Overdue").length;

  const stats = [
    { label: "Total Employees", value: employees.length.toString(), helper: "Currently onboarding", icon: "people-outline", color: "#6366F1" },
    { label: "Active Process", value: inProgressCount.toString(), helper: "Need attention", icon: "trending-up-outline", color: "#3B82F6" },
    { label: "Needs Rev.", value: forReviewCount.toString(), helper: "Awaiting approval", icon: "document-text-outline", color: "#F59E0B" },
    { label: "Avg. Progress", value: `${avgProgress}%`, helper: "Success rate", icon: "analytics-outline", color: "#10B981" },
  ];

  const filteredEmployees = employees.filter(emp => {
    const calculatedStatus = getCalculatedStatus(emp.id, emp.status);
    const matchesSearch = emp.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         emp.position.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All Status" || calculatedStatus === statusFilter;
    const matchesDept = deptFilter === "All Departments" || emp.department === deptFilter;
    return matchesSearch && matchesStatus && matchesDept;
  });


  const getStatusStyle = (status: OnboardingStatus) => {
    switch (status) {
      case "Approved": return styles.statusApproved;
      case "In Progress": return styles.statusInProgress;
      case "For Review": return styles.statusReview;
      case "Overdue": return styles.statusOverdue;
      case "Not Started": return styles.statusNotStarted;
      default: return {};
    }
  };

  const getMiniStatusStyle = (status: string) => {
    switch (status) {
      case "Approved": return { backgroundColor: "#ECFDF5", color: "#059669" };
      case "For Review": return { backgroundColor: "#FFFBEB", color: "#D97706" };
      case "Submitted": return { backgroundColor: "#0F172A", color: "#FFFFFF" };
      case "Pending": return { backgroundColor: "#F1F5F9", color: "#64748B" };
      default: return { backgroundColor: "#F1F5F9", color: "#64748B" };
    }
  };

  const getDeadlineDisplay = (emp: EmployeeOnboarding) => {
    const status = getCalculatedStatus(emp.id, emp.status);
    
    if (status === "Approved") {
      return { 
        label: "Completed", 
        date: emp.deadline,
        color: "#10B981",
        relative: ""
      };
    }

    const isOverdue = status === "Overdue" || (emp.deadlineRelative && emp.deadlineRelative.includes("overdue"));
    const isNear = emp.deadlineRelative && (emp.deadlineRelative.includes("day left") || emp.deadlineRelative.includes("days left")) && !emp.deadlineRelative.includes("overdue");
    
    // Check for "1 day left", "2 days left", "3 days left" for yellow
    const daysLeftMatch = emp.deadlineRelative.match(/(\d+) day/);
    const daysLeft = daysLeftMatch ? parseInt(daysLeftMatch[1]) : 99;
    const isReallyNear = isNear && daysLeft <= 3;

    return {
      label: "Deadline",
      date: emp.deadline,
      color: isOverdue ? "#EF4444" : isReallyNear ? "#F59E0B" : "#64748B",
      relative: emp.deadlineRelative ? `(${emp.deadlineRelative})` : ""
    };
  };

  const renderDetailsModal = () => {
    if (!selectedEmployee) return null;

    const CATEGORIES = [
      { id: "Profile", icon: "person-outline" },
      { id: "Documents", icon: "document-outline" },
      { id: "HR Forms", icon: "reader-outline" },
      { id: "Tasks", icon: "checkbox-outline" },
      { id: "Equipment", icon: "briefcase-outline" },
    ];

    return (
      <Modal visible={!!selectedEmployee} animationType="slide" transparent={false}>
        <SafeAreaView style={styles.modalBg}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Employee Onboarding Details</Text>
              <Text style={styles.modalSubtitle}>View and manage the onboarding progress of {selectedEmployee.name}.</Text>
            </View>
            <Pressable onPress={() => setSelectedEmployee(null)} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#64748B" />
            </Pressable>
          </View>

          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            {/* Profile Summary Card */}
            <View style={styles.detailsCard}>
              <Text style={styles.detailsCardTitle}>Profile Summary</Text>
              <View style={styles.detailsGrid}>
                <View style={styles.detailsGridCol}>
                  <Text style={styles.detailsFieldLabel}>Name</Text>
                  <Text style={styles.detailsFieldValue}>{selectedEmployee.name}</Text>
                </View>
                <View style={styles.detailsGridCol}>
                  <Text style={styles.detailsFieldLabel}>Position</Text>
                  <Text style={styles.detailsFieldValue}>{selectedEmployee.position}</Text>
                </View>
                <View style={styles.detailsGridCol}>
                  <Text style={styles.detailsFieldLabel}>Department</Text>
                  <Text style={styles.detailsFieldValue}>{selectedEmployee.department}</Text>
                </View>
                <View style={styles.detailsGridCol}>
                  <Text style={styles.detailsFieldLabel}>Started</Text>
                  <Text style={styles.detailsFieldValue}>{selectedEmployee.startDate}</Text>
                </View>
                <View style={styles.detailsGridCol}>
                  <Text style={styles.detailsFieldLabel}>{getDeadlineDisplay(selectedEmployee).label}</Text>
                  <Text style={[styles.detailsFieldValue, { color: getDeadlineDisplay(selectedEmployee).color, fontWeight: '700' }]}>
                    {getDeadlineDisplay(selectedEmployee).date} {getDeadlineDisplay(selectedEmployee).relative}
                  </Text>
                </View>
                <View style={styles.detailsGridCol}>
                  <Text style={styles.detailsFieldLabel}>Status</Text>
                  <View style={[styles.statusBadge, getStatusStyle(getCalculatedStatus(selectedEmployee.id, selectedEmployee.status)), { alignSelf: 'flex-start', marginTop: 4 }]}>
                    <Text style={[styles.statusText, { color: (getStatusStyle(getCalculatedStatus(selectedEmployee.id, selectedEmployee.status)) as any).color }]}>
                      {getCalculatedStatus(selectedEmployee.id, selectedEmployee.status)}
                    </Text>
                  </View>
                </View>
                <View style={styles.detailsGridCol}>
                  <Text style={styles.detailsFieldLabel}>Overall Progress</Text>
                  <View style={styles.detailsProgressWrap}>
                    <View style={styles.detailsProgressBar}>
                      <View style={[styles.detailsProgressFill, { width: `${getCalculatedProgress(selectedEmployee.id)}%` }]} />
                    </View>
                    <Text style={styles.detailsProgressText}>{getCalculatedProgress(selectedEmployee.id)}%</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Onboarding Checklist Section */}
            <View style={styles.checklistSection}>
              <Text style={styles.detailsCardTitle}>Onboarding Checklist</Text>
              <Text style={[styles.modalSubtitle, { marginBottom: 16 }]}>View and manage the onboarding progress of {selectedEmployee.name}.</Text>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
                {CATEGORIES.map(cat => (
                  <Pressable
                    key={cat.id}
                    style={[styles.tabItem, activeDetailTab === cat.id && styles.tabItemActive]}
                    onPress={() => setActiveDetailTab(cat.id)}
                  >
                    <Ionicons name={cat.icon as any} size={18} color={activeDetailTab === cat.id ? "#6366F1" : "#64748B"} />
                    <Text style={[styles.tabText, activeDetailTab === cat.id && styles.tabTextActive]}>{cat.id}</Text>
                  </Pressable>
                ))}
              </ScrollView>

              {activeDetailTab === "Profile" && (
                <View style={styles.tabContentCard}>
                  <View style={styles.tabContentHeader}>
                    <View>
                      <Text style={styles.tabContentTitle}>Employee Profile</Text>
                      <Text style={styles.tabContentSubtitle}>Review employee profile information</Text>
                    </View>
                    <View style={styles.completeBadge}>
                      <Ionicons name="checkmark-circle-outline" size={16} color="#10B981" />
                      <Text style={styles.completeBadgeText}>Complete</Text>
                    </View>
                  </View>

                  <View style={styles.profileDetailsGrid}>
                    <View style={styles.profileGridItem}>
                      <Text style={styles.profileLabel}>Full Name</Text>
                      <Text style={styles.profileValue}>{selectedEmployee.name}</Text>
                    </View>
                    <View style={styles.profileGridItem}>
                      <Text style={styles.profileLabel}>Position</Text>
                      <Text style={styles.profileValue}>{selectedEmployee.position}</Text>
                    </View>
                    <View style={styles.profileGridItem}>
                      <Text style={styles.profileLabel}>Department</Text>
                      <Text style={styles.profileValue}>{selectedEmployee.department}</Text>
                    </View>
                    <View style={styles.profileGridItem}>
                      <Text style={styles.profileLabel}>Start Date</Text>
                      <Text style={styles.profileValue}>{selectedEmployee.startDate}</Text>
                    </View>
                  </View>
                </View>
              )}

              {activeDetailTab === "Documents" && (
                <View>
                  {getEmployeeChecklist(selectedEmployee.id, "Documents").map((doc: any, i: number) => (
                    <View key={i} style={styles.checklistCard}>
                      <View style={styles.checklistCardHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.cardItemTitle}>{doc.title}</Text>
                          {doc.date ? <Text style={styles.cardItemSubtitle}>Uploaded: {doc.date}</Text> : null}
                        </View>
                        <View style={[styles.miniStatus, getMiniStatusStyle(doc.status)]}>
                          <Text style={[styles.miniStatusText, { color: (getMiniStatusStyle(doc.status) as any).color }]}>{doc.status}</Text>
                        </View>
                      </View>
                      
                      {doc.file ? (
                        <View style={styles.fileBox}>
                          <View style={styles.fileInfo}>
                            <Ionicons name="document-text-outline" size={18} color="#6366F1" />
                            <Text style={styles.fileName}>{doc.file}</Text>
                          </View>
                          <Pressable style={styles.fileViewBtn}>
                            <Ionicons name="download-outline" size={14} color="#475569" />
                            <Text style={styles.fileViewBtnText}>View</Text>
                          </Pressable>
                        </View>
                      ) : (
                        <View style={[styles.fileBox, { backgroundColor: '#F8FAFC', justifyContent: 'center' }]}>
                          <Text style={{ color: '#94A3B8', fontSize: 13 }}>No file uploaded</Text>
                        </View>
                      )}

                      {doc.needsAction && (
                        <View style={styles.actionRow}>
                          <Pressable 
                            style={[styles.smallActionBtn, { backgroundColor: '#10B981' }]}
                            onPress={() => updateItemStatus(selectedEmployee.id, "Documents", doc.title, "Approved")}
                          >
                            <Ionicons name="checkmark-circle-outline" size={16} color="#FFF" />
                            <Text style={styles.smallActionBtnText}>Approve</Text>
                          </Pressable>
                          <Pressable 
                            style={[styles.smallActionBtn, { backgroundColor: '#EF4444' }]}
                            onPress={() => updateItemStatus(selectedEmployee.id, "Documents", doc.title, "Pending")}
                          >
                            <Ionicons name="close-circle-outline" size={16} color="#FFF" />
                            <Text style={styles.smallActionBtnText}>Reject</Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  ))}

                  <View style={styles.remarkBox}>
                    <Text style={styles.remarkBoxTitle}>Add General Remark for Documents</Text>
                    <View style={styles.remarkInputRow}>
                      <TextInput 
                        style={styles.remarkInput} 
                        placeholder="Add a general remark for all documents..."
                        placeholderTextColor="#94A3B8"
                        multiline
                      />
                      <Pressable style={styles.remarkBtn}>
                        <Ionicons name="chatbox-outline" size={18} color="#FFF" />
                        <Text style={styles.remarkBtnText}>Add</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              )}

              {activeDetailTab === "HR Forms" && (
                <View>
                  {getEmployeeChecklist(selectedEmployee.id, "HR Forms").map((form: any, i: number) => (
                    <View key={i} style={styles.checklistCard}>
                      <View style={styles.checklistCardHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.cardItemTitle}>{form.title}</Text>
                          <Text style={styles.cardItemSubtitle}>{form.subtitle}</Text>
                        </View>
                        <View style={styles.incompleteBadge}>
                          <Ionicons name="checkmark-done" size={14} color="#64748B" />
                          <Text style={styles.incompleteBadgeText}>{form.status}</Text>
                        </View>
                      </View>
                      <Text style={{ marginTop: 12, color: '#64748B', fontSize: 13 }}>No submission yet</Text>
                    </View>
                  ))}
                </View>
              )}

              {activeDetailTab === "Tasks" && (
                <View>
                  {getEmployeeChecklist(selectedEmployee.id, "Tasks").map((task: any, i: number) => (
                    <View key={i} style={styles.checklistCard}>
                      <View style={styles.checklistCardHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.cardItemTitle}>{task.title}</Text>
                          {task.subtitle ? <Text style={styles.cardItemSubtitle}>{task.subtitle}</Text> : null}
                          {task.date ? <Text style={[styles.cardItemSubtitle, { color: '#10B981', marginTop: 2 }]}>Completed: {task.date}</Text> : null}
                        </View>
                        <View style={[styles.miniStatus, getMiniStatusStyle(task.status)]}>
                          <Text style={[styles.miniStatusText, { color: (getMiniStatusStyle(task.status) as any).color }]}>{task.status}</Text>
                        </View>
                      </View>

                      {task.needsAction && (
                        <View style={styles.actionRow}>
                          <Pressable 
                            style={[styles.smallActionBtn, { backgroundColor: '#10B981' }]}
                            onPress={() => updateItemStatus(selectedEmployee.id, "Tasks", task.title, "Approved")}
                          >
                            <Ionicons name="checkmark-circle-outline" size={16} color="#FFF" />
                            <Text style={styles.smallActionBtnText}>Approve</Text>
                          </Pressable>
                          <Pressable 
                            style={[styles.smallActionBtn, { backgroundColor: '#EF4444' }]}
                            onPress={() => updateItemStatus(selectedEmployee.id, "Tasks", task.title, "Pending")}
                          >
                            <Ionicons name="close-circle-outline" size={16} color="#FFF" />
                            <Text style={styles.smallActionBtnText}>Reject</Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  ))}

                  <View style={[styles.remarkBox, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}>
                    <Text style={[styles.remarkBoxTitle, { color: '#166534' }]}>Add General Remark for Tasks</Text>
                    <View style={styles.remarkInputRow}>
                      <TextInput 
                        style={[styles.remarkInput, { borderColor: '#BBF7D0' }]} 
                        placeholder="Add a general remark for all tasks..."
                        placeholderTextColor="#94A3B8"
                        multiline
                      />
                      <Pressable style={[styles.remarkBtn, { backgroundColor: '#22C55E' }]}>
                        <Ionicons name="chatbox-outline" size={18} color="#FFF" />
                        <Text style={styles.remarkBtnText}>Add</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              )}

              {activeDetailTab === "Equipment" && (
                <View>
                  {getEmployeeChecklist(selectedEmployee.id, "Equipment").map((item: any, i: number) => (
                    <View key={i} style={styles.checklistCard}>
                      <View style={styles.checklistCardHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.cardItemTitle}>{item.title}</Text>
                          <Text style={styles.cardItemSubtitle}>{item.category}</Text>
                          {item.requested ? <Text style={[styles.cardItemSubtitle, { color: '#F59E0B', marginTop: 2 }]}>Requested: {item.requested}</Text> : null}
                          {item.issued ? <Text style={[styles.cardItemSubtitle, { color: '#6366F1' }]}>Issued: {item.issued}</Text> : null}
                        </View>
                        <View style={[styles.miniStatus, getMiniStatusStyle(item.status)]}>
                          <Text style={[styles.miniStatusText, { color: (getMiniStatusStyle(item.status) as any).color }]}>{item.status}</Text>
                        </View>
                      </View>

                      {item.file ? (
                        <View style={[styles.fileBox, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' }]}>
                          <View style={styles.fileInfo}>
                            <Ionicons name="document-text-outline" size={18} color="#7C3AED" />
                            <View>
                              <Text style={[styles.fileName, { color: '#5B21B6' }]}>Proof of Receipt</Text>
                              <Text style={{ fontSize: 11, color: '#7C3AED' }}>{item.file}</Text>
                            </View>
                          </View>
                          <Pressable style={styles.fileViewBtn}>
                            <Ionicons name="download-outline" size={14} color="#475569" />
                            <Text style={styles.fileViewBtnText}>View</Text>
                          </Pressable>
                        </View>
                      ) : null}

                      {item.needsAction && (
                        <View style={styles.actionRow}>
                          <Pressable 
                            style={[styles.smallActionBtn, { backgroundColor: '#10B981' }]}
                            onPress={() => updateItemStatus(selectedEmployee.id, "Equipment", item.title, "Approved")}
                          >
                            <Ionicons name="checkmark-circle-outline" size={16} color="#FFF" />
                            <Text style={styles.smallActionBtnText}>Approve</Text>
                          </Pressable>
                          <Pressable 
                            style={[styles.smallActionBtn, { backgroundColor: '#EF4444' }]}
                            onPress={() => updateItemStatus(selectedEmployee.id, "Equipment", item.title, "Pending")}
                          >
                            <Ionicons name="close-circle-outline" size={16} color="#FFF" />
                            <Text style={styles.smallActionBtnText}>Reject</Text>
                          </Pressable>
                        </View>
                      )}
                    </View>
                  ))}

                  <View style={[styles.remarkBox, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' }]}>
                    <Text style={[styles.remarkBoxTitle, { color: '#5B21B6' }]}>Add General Remark for Equipment</Text>
                    <View style={styles.remarkInputRow}>
                      <TextInput 
                        style={[styles.remarkInput, { borderColor: '#DDD6FE' }]} 
                        placeholder="Add a general remark for all equipment..."
                        placeholderTextColor="#94A3B8"
                        multiline
                      />
                      <Pressable style={[styles.remarkBtn, { backgroundColor: '#8B5CF6' }]}>
                        <Ionicons name="chatbox-outline" size={18} color="#FFF" />
                        <Text style={styles.remarkBtnText}>Add</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              )}

            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  const renderPickerOverlay = () => {
    if (!filterType) return null;
    const items = filterType === "status" ? STATUSES : DEPARTMENTS;
    const selected = filterType === "status" ? statusFilter : deptFilter;

    return (
      <View style={[StyleSheet.absoluteFill, styles.pickerOverlay]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setFilterType(null)} />
        <View style={styles.pickerSheet}>
          <ScrollView bounces={false}>
            {items.map(item => (
              <Pressable
                key={item}
                style={styles.pickerItem}
                onPress={() => {
                  if (filterType === "status") setStatusFilter(item);
                  else setDeptFilter(item);
                  setFilterType(null);
                }}
              >
                <Text style={styles.pickerItemText}>{item}</Text>
                {selected === item && <Ionicons name="checkmark" size={18} color="#2563EB" />}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.layout}>
        {!isMobile && (
          <Sidebar
            role="hr"
            userName={session.name}
            email={session.email}
            activeScreen="Onboarding"
            navigation={navigation}
          />
        )}

        <View style={styles.mainContent}>
          {isMobile && (
            <MobileRoleMenu
              role="hr"
              userName={session.name}
              email={session.email}
              activeScreen="Onboarding"
              navigation={navigation}
            />
          )}

          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <GradientHero style={styles.heroCard}>
              <Text style={styles.eyebrow}>HR Management Portal</Text>
              <Text style={styles.title}>HR Onboarding Dashboard</Text>
              <Text style={styles.subtitle}>
                Monitor and manage employee onboarding progress in real-time.
              </Text>
            </GradientHero>

            {/* Stats Overview */}
            <View style={styles.statsGrid}>
              {stats.map((stat, idx) => (
                <View key={idx} style={styles.statCard}>
                  <View style={styles.statHeader}>
                    <Text style={styles.statValue}>{stat.value}</Text>
                    <Ionicons name={stat.icon as any} size={20} color={stat.color} />
                  </View>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                   {stat.label === "Avg. Progress" ? (
                    <View style={styles.progressStatWrap}>
                      <View style={styles.miniProgressBar}>
                        <View style={[styles.miniProgressFill, { width: `${avgProgress}%`, backgroundColor: stat.color }]} />
                      </View>
                    </View>
                  ) : (
                    <Text style={styles.statHelper}>{stat.helper}</Text>
                  )}
                </View>
              ))}
            </View>

            {/* Alert Banners */}
            <View style={styles.alertsContainer}>
              {overdueCount > 0 && (
                <View style={[styles.alertCard, styles.overdueAlert]}>
                  <View style={styles.alertIconBg}>
                    <Ionicons name="calendar-outline" size={20} color="#EF4444" />
                  </View>
                  <View style={styles.alertTextContent}>
                    <Text style={styles.alertTitle}>{overdueCount} Overdue {overdueCount === 1 ? 'Employee' : 'Employees'}</Text>
                    <Text style={styles.alertSubtitle}>Requires immediate attention</Text>
                  </View>
                </View>
              )}

              {forReviewCount > 0 && (
                <View style={[styles.alertCard, styles.pendingAlert]}>
                  <View style={[styles.alertIconBg, { backgroundColor: "#FFF7ED" }]}>
                    <Ionicons name="document-text-outline" size={20} color="#F59E0B" />
                  </View>
                  <View style={styles.alertTextContent}>
                    <Text style={[styles.alertTitle, { color: "#9A3412" }]}>{forReviewCount} Pending Review</Text>
                    <Text style={[styles.alertSubtitle, { color: "#C2410C" }]}>Awaiting your approval</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Main Content Card */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Employees in Onboarding</Text>
              </View>
              
              <View style={styles.filterRow}>
                <View style={styles.searchBar}>
                  <Feather name="search" size={18} color="#94A3B8" />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search employees..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                </View>
                
                {!isMobile && (
                  <View style={styles.desktopFilters}>
                    <Pressable style={styles.filterButton} onPress={() => setFilterType("status")}>
                      <Text style={styles.filterButtonText}>{statusFilter}</Text>
                      <Ionicons name="chevron-down" size={16} color="#475569" />
                    </Pressable>
                    <Pressable style={styles.filterButton} onPress={() => setFilterType("dept")}>
                      <Text style={styles.filterButtonText}>{deptFilter}</Text>
                      <Ionicons name="chevron-down" size={16} color="#475569" />
                    </Pressable>
                  </View>
                )}
              </View>

              {isMobile && (
                <View style={styles.mobileFilterRow}>
                  <Pressable style={styles.mobileFilterButton} onPress={() => setFilterType("status")}>
                    <Text style={styles.mobileFilterButtonText} numberOfLines={1}>{statusFilter}</Text>
                    <Ionicons name="chevron-down" size={16} color="#94A3B8" />
                  </Pressable>
                  <Pressable style={styles.mobileFilterButton} onPress={() => setFilterType("dept")}>
                    <Text style={styles.mobileFilterButtonText} numberOfLines={1}>{deptFilter}</Text>
                    <Ionicons name="chevron-down" size={16} color="#94A3B8" />
                  </Pressable>
                </View>
              )}

              {/* Employee List */}
              <View style={styles.listContainer}>
                {filteredEmployees.map((emp) => (
                  <View key={emp.id} style={styles.employeeCard}>
                    <View style={styles.employeeHeader}>
                      <View style={styles.empInfo}>
                        <Text style={styles.empName}>{emp.name}</Text>
                        <Text style={styles.empMeta}>{emp.position} • {emp.department}</Text>
                      </View>
                      <View style={[styles.statusBadge, getStatusStyle(getCalculatedStatus(emp.id, emp.status))]}>
                        <Text style={[styles.statusText, { color: "inherit" as any }]}>{getCalculatedStatus(emp.id, emp.status)}</Text>
                      </View>
                    </View>

                    <View style={styles.progressSection}>
                      <View style={styles.progressLabelRow}>
                        <Text style={styles.progressLabel}>Onboarding Progress</Text>
                        <Text style={styles.progressPercent}>{getCalculatedProgress(emp.id)}%</Text>
                      </View>
                      <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${getCalculatedProgress(emp.id)}%` }]} />
                      </View>
                    </View>

                    <View style={styles.employeeFooter}>
                      <View style={styles.footerInfo}>
                        <Text style={styles.footerLabel}><Text style={{ fontWeight: '700' }}>Started:</Text> {emp.startDate}</Text>
                        <Text style={[styles.footerDeadline, { color: getDeadlineDisplay(emp).color }]}>
                          <Text style={{ fontWeight: '700' }}>{getDeadlineDisplay(emp).label}:</Text> {getDeadlineDisplay(emp).date} {getDeadlineDisplay(emp).relative}
                        </Text>
                      </View>
                      <Pressable style={styles.actionBtn} onPress={() => setSelectedEmployee(emp)}>
                        <Feather name="eye" size={18} color="#6366F1" />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </ScrollView>
        </View>
        {renderPickerOverlay()}
        {renderDetailsModal()}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  layout: {
    flex: 1,
    flexDirection: "row",
  },
  mainContent: {
    flex: 1,
    height: "100%",
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  heroCard: {
    padding: 24,
    borderRadius: 24,
    marginBottom: 20,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "800",
    color: "rgba(255, 255, 255, 0.8)",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#FFFFFF",
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.9)",
    lineHeight: 22,
    fontWeight: "500",
    maxWidth: "90%",
  },

  // Stats Grid
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },
  statLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748B",
    marginBottom: 4,
  },
  statHelper: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "500",
  },
  progressStatWrap: {
    marginTop: 6,
  },
  miniProgressBar: {
    height: 6,
    backgroundColor: "#F1F5F9",
    borderRadius: 3,
    overflow: "hidden",
  },
  miniProgressFill: {
    height: "100%",
    borderRadius: 3,
  },

  // Alerts
  alertsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  overdueAlert: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA",
  },
  pendingAlert: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FEF3C7",
  },
  alertIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  alertTextContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#991B1B",
  },
  alertSubtitle: {
    fontSize: 12,
    color: "#B91C1C",
    fontWeight: "600",
    marginTop: 2,
  },

  // Section Card
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingTop: 20,
    paddingBottom: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: "#0F172A",
  },
  desktopFilters: {
    flexDirection: "row",
    gap: 8,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    gap: 8,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  mobileFilterRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  mobileFilterButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F1F5F9",
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 44,
  },
  mobileFilterButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    flex: 1,
    marginRight: 8,
  },

  // Employee List
  listContainer: {
    paddingHorizontal: 16,
  },
  employeeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
  },
  employeeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  empInfo: {
    flex: 1,
    paddingRight: 10,
  },
  empName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  empMeta: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  statusInProgress: {
    backgroundColor: "#DBEAFE",
    color: "#1E40AF",
  },
  statusReview: {
    backgroundColor: "#FEF3C7",
    color: "#92400E",
  },
  statusApproved: {
    backgroundColor: "#D1FAE5",
    color: "#065F46",
  },
  statusOverdue: {
    backgroundColor: "#FEE2E2",
    color: "#991B1B",
  },
  statusNotStarted: {
    backgroundColor: "#F1F5F9",
    color: "#475569",
  },
  progressSection: {
    marginBottom: 16,
  },
  progressLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
  },
  progressPercent: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  progressBar: {
    height: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#1e3a8a",
    borderRadius: 4,
  },
  employeeFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F8FAFC",
  },
  footerInfo: {
    flex: 1,
  },
  footerLabel: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
    marginBottom: 4,
  },
  footerDeadline: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F5F3FF",
    alignItems: "center",
    justifyContent: "center",
  },
  pickerOverlay: {
    backgroundColor: "rgba(15,23,42,0.4)",
    zIndex: 1000,
  },
  pickerSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "50%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  pickerItem: {
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  pickerItemText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
  },
  modalBg: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 20,
  },
  closeBtn: {
    padding: 4,
  },
  modalBody: {
    flex: 1,
    padding: 16,
  },
  detailsCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 4,
  },
  detailsCardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 16,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 20,
  },
  detailsGridCol: {
    width: "46%",
  },
  detailsFieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  detailsFieldValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#334155",
  },
  detailsProgressWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
  },
  detailsProgressBar: {
    flex: 1,
    height: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 4,
    overflow: "hidden",
  },
  detailsProgressFill: {
    height: "100%",
    backgroundColor: "#0F172A",
  },
  detailsProgressText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  checklistSection: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  tabScroll: {
    marginBottom: 20,
  },
  tabItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#F8FAFC",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "transparent",
  },
  tabItemActive: {
    backgroundColor: "#EEF2FF",
    borderColor: "#6366F1",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
    marginLeft: 8,
  },
  tabTextActive: {
    color: "#6366F1",
  },
  tabContentCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  tabContentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  tabContentTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1E293B",
  },
  tabContentSubtitle: {
    fontSize: 12,
    color: "#64748B",
  },
  completeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  completeBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
  },
  profileDetailsGrid: {
    gap: 16,
  },
  profileGridItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 10,
  },
  profileLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#94A3B8",
    marginBottom: 2,
  },
  profileValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
  },
  checklistCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderColor: "#E2E8F0",
    borderLeftColor: "#6366F1",
  },
  checklistCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  cardItemTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1E293B",
    marginBottom: 2,
  },
  cardItemSubtitle: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  miniStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  miniStatusText: {
    fontSize: 11,
    fontWeight: "800",
  },
  fileBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginTop: 8,
  },
  fileInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    marginRight: 10,
  },
  fileName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1E293B",
  },
  fileViewBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  fileViewBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  smallActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  smallActionBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  remarkBox: {
    backgroundColor: "#EFF6FF",
    borderRadius: 18,
    padding: 16,
    marginTop: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  remarkBoxTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#1E40AF",
    marginBottom: 12,
  },
  remarkInputRow: {
    flexDirection: "row",
    gap: 10,
  },
  remarkInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: "#1E293B",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    minHeight: 44,
  },
  remarkBtn: {
    backgroundColor: "#3B82F6",
    width: 80,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 4,
  },
  remarkBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  incompleteBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  incompleteBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
  },
});
