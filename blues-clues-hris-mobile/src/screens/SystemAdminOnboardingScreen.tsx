import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  useWindowDimensions,
  Pressable,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { GradientHero } from "../components/GradientHero";

type OnboardingItem = {
  id: string;
  name: string;
  description?: string;
  required: boolean;
};

type Template = {
  id: string;
  name: string;
  department: string;
  position: string;
  documents: number;
  documentList?: OnboardingItem[];
  tasks: number;
  taskList?: OnboardingItem[];
  equipment: number;
  equipmentList?: OnboardingItem[];
  deadline: string;
};

const INITIAL_TEMPLATES: Template[] = [
  {
    id: "1",
    name: "Software Engineer Onboarding",
    department: "Engineering",
    position: "Software Engineer",
    documents: 6,
    documentList: [
      { id: "d1", name: "Birth Certificate (PSA)", required: true },
      { id: "d2", name: "NBI Clearance", required: true },
      { id: "d3", name: "SSS E-1 Form", required: true },
      { id: "d4", name: "PhilHealth MDR", required: true },
      { id: "d5", name: "Pag-IBIG MDF", required: true },
      { id: "d6", name: "BIR Form 2316", required: false },
    ],
    tasks: 5,
    taskList: [
      { id: "t1", name: "Complete Company Orientation", description: "Watch orientation video and complete quiz", required: true },
      { id: "t2", name: "IT Security Training", description: "Complete cybersecurity awareness module", required: true },
      { id: "t3", name: "Set Up Email Signature", description: "Configure official email signature", required: true },
      { id: "t4", name: "Review Employee Handbook", description: "Read and acknowledge employee handbook", required: true },
      { id: "t5", name: "Development Environment Setup", description: "Install required development tools", required: true },
    ],
    equipment: 4,
    equipmentList: [
      { id: "e1", name: "MacBook Pro M3", required: true },
      { id: "e2", name: "External Monitor (27\")", required: true },
      { id: "e3", name: "Wireless Keyboard", required: false },
      { id: "e4", name: "Wireless Mouse", required: false },
    ],
    deadline: "7 days",
  },
  {
    id: "2",
    name: "Product Manager Onboarding",
    department: "Product",
    position: "Product Manager",
    documents: 5,
    tasks: 4,
    equipment: 3,
    deadline: "7 days",
  },
];

type Department = {
  id: string;
  name: string;
  employees: number;
};

type PositionItem = {
  id: string;
  title: string;
  department: string;
};

const INITIAL_DEPARTMENTS: Department[] = [
  { id: "1", name: "Engineering", employees: 45 },
  { id: "2", name: "Product", employees: 12 },
  { id: "3", name: "Design", employees: 8 },
  { id: "4", name: "Marketing", employees: 15 },
  { id: "5", name: "Analytics", employees: 6 },
];

const INITIAL_POSITIONS: PositionItem[] = [
  { id: "1", title: "Software Engineer", department: "Engineering" },
  { id: "2", title: "Senior Software Engineer", department: "Engineering" },
  { id: "3", title: "Product Manager", department: "Product" },
  { id: "4", title: "UX Designer", department: "Design" },
  { id: "5", title: "Marketing Specialist", department: "Marketing" },
  { id: "6", title: "Data Analyst", department: "Analytics" },
];

export function SystemAdminOnboardingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const session = route.params?.session ?? { name: "Admin", email: "", role: "system_admin" };
  const { width } = useWindowDimensions();
  const isMobile = width < 900;

  const [templates, setTemplates] = useState<Template[]>(INITIAL_TEMPLATES);
  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [positions, setPositions] = useState<PositionItem[]>(INITIAL_POSITIONS);
  const [activeTab, setActiveTab] = useState("Templates");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal & Form State
  const [isTemplateModalVisible, setIsTemplateModalVisible] = useState(false);
  const [isDeptModalVisible, setIsDeptModalVisible] = useState(false);
  const [isPosModalVisible, setIsPosModalVisible] = useState(false);

  // Edit Template Modal State
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [editTab, setEditTab] = useState<"Documents" | "Tasks" | "Equipment">("Documents");
  const [newItemName, setNewItemName] = useState("");
  const [newItemDesc, setNewItemDesc] = useState("");

  const [newTemplate, setNewTemplate] = useState({
    name: "",
    department: "",
    position: "",
    deadline: 7,
  });

  const [newDeptName, setNewDeptName] = useState("");
  const [newPos, setNewPos] = useState({ title: "", department: "" });

  // Custom Pickers State
  const [pickerType, setPickerType] = useState<"department" | "position" | "pos_department" | null>(null);

  const totalEmployees = departments.reduce((acc, dept) => acc + dept.employees, 0);

  const stats = [
    { label: "Templates", value: String(templates.length), helper: "Onboarding templates", icon: "clipboard-outline" },
    { label: "Departments", value: String(departments.length), helper: "Active departments", icon: "business-outline" },
    { label: "Positions", value: String(positions.length), helper: "Position types", icon: "id-card-outline" },
    { label: "Total Employees", value: String(totalEmployees), helper: "Across all departments", icon: "people-outline" },
  ];

  const filteredTemplates = templates.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredDepts = departments.filter(d =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPositions = positions.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateTemplate = () => {
    if (!newTemplate.name || !newTemplate.department || !newTemplate.position) return;

    const template: Template = {
      id: Math.random().toString(36).substr(2, 9),
      name: newTemplate.name,
      department: newTemplate.department,
      position: newTemplate.position,
      documents: 0,
      tasks: 0,
      equipment: 0,
      deadline: `${newTemplate.deadline} days`,
    };

    setTemplates([template, ...templates]);
    setIsTemplateModalVisible(false);
    setNewTemplate({ name: "", department: "", position: "", deadline: 7 });
  };

  const handleCreateDepartment = () => {
    if (!newDeptName) return;

    const dept: Department = {
      id: Math.random().toString(36).substr(2, 9),
      name: newDeptName,
      employees: 0,
    };

    setDepartments([dept, ...departments]);
    setNewDeptName("");
  };

  const handleCreatePosition = () => {
    if (!newPos.title || !newPos.department) return;

    const position: PositionItem = {
      id: Math.random().toString(36).substr(2, 9),
      title: newPos.title,
      department: newPos.department,
    };

    setPositions([position, ...positions]);
    setNewPos({ title: "", department: "" });
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
  };

  const handleDeleteDept = (id: string) => {
    setDepartments(departments.filter(d => d.id !== id));
  };

  const handleDeletePos = (id: string) => {
    setPositions(positions.filter(p => p.id !== id));
  };

  const adjustDeadline = (amount: number) => {
    setNewTemplate(prev => ({
      ...prev,
      deadline: Math.max(1, prev.deadline + amount)
    }));
  };

  const openEditModal = (template: Template) => {
    const cloned = JSON.parse(JSON.stringify(template));
    if (!cloned.documentList) cloned.documentList = [];
    if (!cloned.taskList) cloned.taskList = [];
    if (!cloned.equipmentList) cloned.equipmentList = [];
    setEditingTemplate(cloned);
    setEditTab("Documents");
    setNewItemName("");
    setNewItemDesc("");
    setIsEditModalVisible(true);
  };

  const handleAddItem = () => {
    if (!editingTemplate || !newItemName) return;
    const newItem: OnboardingItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: newItemName,
      description: newItemDesc,
      required: true,
    };

    if (editTab === "Documents") {
      setEditingTemplate({ ...editingTemplate, documentList: [...(editingTemplate.documentList || []), newItem] });
    } else if (editTab === "Tasks") {
      setEditingTemplate({ ...editingTemplate, taskList: [...(editingTemplate.taskList || []), newItem] });
    } else {
      setEditingTemplate({ ...editingTemplate, equipmentList: [...(editingTemplate.equipmentList || []), newItem] });
    }
    setNewItemName("");
    setNewItemDesc("");
  };

  const handleRemoveItem = (id: string) => {
    if (!editingTemplate) return;
    if (editTab === "Documents") {
      setEditingTemplate({ ...editingTemplate, documentList: editingTemplate.documentList?.filter(i => i.id !== id) });
    } else if (editTab === "Tasks") {
      setEditingTemplate({ ...editingTemplate, taskList: editingTemplate.taskList?.filter(i => i.id !== id) });
    } else {
      setEditingTemplate({ ...editingTemplate, equipmentList: editingTemplate.equipmentList?.filter(i => i.id !== id) });
    }
  };

  const handleToggleRequired = (id: string) => {
    if (!editingTemplate) return;
    const toggle = (list?: OnboardingItem[]) => list?.map(i => i.id === id ? { ...i, required: !i.required } : i);

    if (editTab === "Documents") {
      setEditingTemplate({ ...editingTemplate, documentList: toggle(editingTemplate.documentList) });
    } else if (editTab === "Tasks") {
      setEditingTemplate({ ...editingTemplate, taskList: toggle(editingTemplate.taskList) });
    } else {
      setEditingTemplate({ ...editingTemplate, equipmentList: toggle(editingTemplate.equipmentList) });
    }
  };

  const handleSaveTemplate = () => {
    if (!editingTemplate) return;
    setTemplates(prev => prev.map(t => t.id === editingTemplate.id ? {
      ...editingTemplate,
      documents: editingTemplate.documentList?.length || 0,
      tasks: editingTemplate.taskList?.length || 0,
      equipment: editingTemplate.equipmentList?.length || 0
    } : t));
    setIsEditModalVisible(false);
  };

  const renderPickerOverlay = () => {
    if (pickerType === null) return null;

    let items: string[] = [];
    let selectedValue = "";

    if (pickerType === "department") {
      items = departments.map(d => d.name);
      selectedValue = newTemplate.department;
    } else if (pickerType === "position") {
      items = positions.map(p => p.title);
      selectedValue = newTemplate.position;
    } else if (pickerType === "pos_department") {
      items = departments.map(d => d.name);
      selectedValue = newPos.department;
    }

    return (
      <View style={[StyleSheet.absoluteFill, styles.pickerOverlay]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setPickerType(null)} />
        <View style={styles.pickerSheet}>
          <ScrollView bounces={false} style={{ marginVertical: 4 }}>
            {items.map((item) => (
              <Pressable
                key={item}
                style={styles.pickerItem}
                onPress={() => {
                  if (pickerType === "department") setNewTemplate(prev => ({ ...prev, department: item }));
                  else if (pickerType === "position") setNewTemplate(prev => ({ ...prev, position: item }));
                  else if (pickerType === "pos_department") setNewPos(prev => ({ ...prev, department: item }));
                  setPickerType(null);
                }}
              >
                <Text style={styles.pickerItemText}>{item}</Text>
                {selectedValue === item && (
                  <Ionicons name="checkmark" size={18} color="#2563EB" />
                )}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </View>
    );
  };

  const renderEditTemplateModal = () => {
    if (!editingTemplate) return null;

    const tabs = [
      { id: "Documents", label: "Documents", icon: "document-text-outline", count: editingTemplate.documentList?.length || 0, list: editingTemplate.documentList },
      { id: "Tasks", label: "Tasks", icon: "list", count: editingTemplate.taskList?.length || 0, list: editingTemplate.taskList },
      { id: "Equipment", label: "Equipment", icon: "cube-outline", count: editingTemplate.equipmentList?.length || 0, list: editingTemplate.equipmentList },
    ];

    const activeTabData = tabs.find(t => t.id === editTab);

    return (
      <Modal visible={isEditModalVisible} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
          <View style={[styles.modalCard, { width: isMobile ? '100%' : 700, height: isMobile ? '80%' : undefined, maxHeight: '90%', padding: 0 }]}>
            {/* Header */}
            <View style={[styles.modalHeader, { padding: 24, paddingBottom: 16 }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>Edit Template: {editingTemplate.name}</Text>
                <Text style={[styles.modalSubtitle, { marginTop: 4 }]} numberOfLines={1}>Configure documents, tasks, and equipment for this onboarding template</Text>
              </View>
              <Pressable onPress={() => setIsEditModalVisible(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </Pressable>
            </View>

            {/* Tabs */}
            <View style={styles.editTabBar}>
              {tabs.map(tab => (
                <Pressable
                  key={tab.id}
                  style={[styles.editTabItem, editTab === tab.id && styles.editTabActive, { gap: 4 }]}
                  onPress={() => {
                    setEditTab(tab.id as any);
                    setNewItemName("");
                    setNewItemDesc("");
                  }}
                >
                  <Ionicons name={tab.icon as any} size={14} color={editTab === tab.id ? "#0F172A" : "#64748B"} />
                  <Text style={[styles.editTabLabel, editTab === tab.id && styles.editTabLabelActive, { fontSize: 12 }]}>
                    {isMobile ? tab.label.slice(0, 4) : tab.label} ({tab.count})
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={{ height: 1, backgroundColor: '#E2E8F0', marginHorizontal: 24, marginBottom: 16 }} />

            {/* Table Area */}
            <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
              <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
                <View style={styles.editTableHeader}>
                  <Text style={[styles.editTableCol, { flex: 3 }]}>{editTab === "Tasks" ? "Task Name" : editTab === "Equipment" ? "Equipment Name" : "Document Name"}</Text>
                  <Text style={[styles.editTableCol, { flex: 1.5, textAlign: 'center' }]}>Required</Text>
                  <Text style={[styles.editTableCol, { flex: 0.8, textAlign: 'center' }]}>Actions</Text>
                </View>

                {activeTabData?.list?.map((item) => (
                  <View key={item.id} style={styles.editTableRow}>
                    <View style={{ flex: 3, paddingRight: 8 }}>
                      <Text style={[styles.editTableCell, { fontWeight: '600', color: '#0F172A' }]} numberOfLines={1} ellipsizeMode="tail">{item.name}</Text>
                      {editTab === "Tasks" && item.description && <Text style={{ fontSize: 11, color: '#64748B', marginTop: 2 }} numberOfLines={1}>{item.description}</Text>}
                    </View>

                    <View style={{ flex: 1.5, alignItems: 'center' }}>
                      <Pressable
                        style={[styles.requiredBadge, !item.required && styles.optionalBadge]}
                        onPress={() => handleToggleRequired(item.id)}
                      >
                        <Text style={[styles.requiredBadgeText, !item.required && styles.optionalBadgeText]}>
                          {item.required ? "Required" : "Optional"}
                        </Text>
                      </Pressable>
                    </View>

                    <View style={{ flex: 0.8, alignItems: 'center' }}>
                      <Pressable onPress={() => handleRemoveItem(item.id)}>
                        <Ionicons name="trash-outline" size={18} color="#EF4444" />
                      </Pressable>
                    </View>
                  </View>
                ))}

                {/* Add New Section */}
                <View style={[styles.addNewContainer,
                editTab === "Documents" && { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' },
                editTab === "Tasks" && { backgroundColor: '#F0FDF4', borderColor: '#DCFCE7' },
                editTab === "Equipment" && { backgroundColor: '#F5F3FF', borderColor: '#EDE9FE' }
                ]}>
                  <Text style={styles.addNewTitle}>
                    Add New {editTab === "Equipment" ? "Equipment" : editTab.slice(0, -1)}
                  </Text>
                  <View style={styles.addNewRow}>
                    <TextInput
                      style={styles.addNewInput}
                      placeholder={editTab === "Equipment" ? "Equipment name..." : `${editTab.slice(0, -1)} name...`}
                      value={newItemName}
                      onChangeText={setNewItemName}
                    />
                    <Pressable
                      style={[styles.addNewBtn, !newItemName && { opacity: 0.5 }]}
                      onPress={handleAddItem}
                      disabled={!newItemName}
                    >
                      <Ionicons name="add" size={20} color="#FFFFFF" />
                      <Text style={styles.addNewBtnText}>Add</Text>
                    </Pressable>
                  </View>
                  {editTab === "Tasks" && (
                    <TextInput
                      style={[styles.addNewInput, { marginTop: 12, height: 80, textAlignVertical: 'top' }]}
                      placeholder="Task description (optional)..."
                      value={newItemDesc}
                      onChangeText={setNewItemDesc}
                      multiline
                    />
                  )}
                </View>
              </View>
            </ScrollView>

            {/* Footer */}
            <View style={styles.editModalFooter}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setIsEditModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Close</Text>
              </Pressable>
              <Pressable
                style={styles.createButton}
                onPress={handleSaveTemplate}
              >
                <Ionicons name="save-outline" size={18} color="#FFFFFF" />
                <Text style={styles.createButtonText}>Save Changes</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.layout}>
        {!isMobile && (
          <Sidebar
            role="system_admin"
            userName={session.name}
            email={session.email}
            activeScreen="Onboarding"
            navigation={navigation}
          />
        )}

        <View style={styles.mainContent}>
          {isMobile && (
            <MobileRoleMenu
              role="system_admin"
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
              <Text style={styles.eyebrow}>System Administration</Text>
              <Text style={styles.title}>Onboarding Process</Text>
              <Text style={styles.subtitle}>
                Manage onboarding templates, departments, and system settings.
              </Text>
            </GradientHero>

            {/* Stats Overview */}
            <View style={styles.statsGrid}>
              {stats.map((stat, idx) => (
                <View key={idx} style={styles.statCard}>
                  <View style={styles.statHeader}>
                    <Text style={styles.statValue}>{stat.value}</Text>
                    <Ionicons name={stat.icon as any} size={20} color="#94A3B8" />
                  </View>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                  <Text style={styles.statHelper}>{stat.helper}</Text>
                </View>
              ))}
            </View>

            {/* System Configuration Sections */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>System Configuration</Text>

              <View style={styles.tabBar}>
                {[
                  { id: "Templates", label: "Templates", icon: "clipboard-outline" },
                  { id: "Departments", label: "Departments", icon: "business-outline" },
                  { id: "Positions", label: "Positions", icon: "id-card-outline" }
                ].map((tab) => (
                  <Pressable
                    key={tab.id}
                    onPress={() => setActiveTab(tab.id)}
                    style={[styles.tab, activeTab === tab.id && styles.activeTab]}
                  >
                    <Ionicons
                      name={tab.icon as any}
                      size={18}
                      color={activeTab === tab.id ? "#0F172A" : "#64748B"}
                    />
                    <Text
                      style={[styles.tabText, activeTab === tab.id && styles.activeTabText]}
                      numberOfLines={1}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.searchRow}>
                <View style={styles.searchBar}>
                  <Feather name="search" size={18} color="#94A3B8" />
                  <TextInput
                    style={styles.searchInput}
                    placeholder={`Search ${activeTab.toLowerCase()}...`}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                  />
                </View>
                <Pressable
                  style={styles.addButton}
                  onPress={() => {
                    if (activeTab === "Templates") setIsTemplateModalVisible(true);
                    else if (activeTab === "Departments") setIsDeptModalVisible(true);
                    else if (activeTab === "Positions") setIsPosModalVisible(true);
                  }}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.addButtonText}>
                    {activeTab === "Templates" ? "New Template" : activeTab === "Departments" ? "Add Department" : "Add Position"}
                  </Text>
                </Pressable>
              </View>

              {/* Templates Tab */}
              {activeTab === "Templates" && (
                <View style={styles.listContainer}>
                  {filteredTemplates.map((template) => (
                    <View key={template.id} style={styles.templateCard}>
                      <View style={styles.templateHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.templateName}>{template.name}</Text>
                          <Text style={styles.templateMeta}>
                            {template.department} • {template.position}
                          </Text>
                        </View>
                        <View style={styles.actionButtons}>
                          <Pressable
                            style={styles.iconButton}
                            onPress={() => openEditModal(template)}
                          >
                            <Feather name="edit-2" size={16} color="#64748B" />
                          </Pressable>
                          <Pressable
                            style={styles.iconButton}
                            onPress={() => handleDeleteTemplate(template.id)}
                          >
                            <Feather name="trash-2" size={16} color="#EF4444" />
                          </Pressable>
                        </View>
                      </View>

                      <View style={styles.templateStats}>
                        <View style={styles.miniStat}>
                          <Text style={styles.miniStatValue}>{template.documents}</Text>
                          <Text style={styles.miniStatLabel}>Docs</Text>
                        </View>
                        <View style={styles.miniStat}>
                          <Text style={styles.miniStatValue}>{template.tasks}</Text>
                          <Text style={styles.miniStatLabel}>Tasks</Text>
                        </View>
                        <View style={styles.miniStat}>
                          <Text style={styles.miniStatValue}>{template.equipment}</Text>
                          <Text style={styles.miniStatLabel}>Equip</Text>
                        </View>
                        <View style={styles.miniStat}>
                          <Text style={styles.miniStatValue}>{template.deadline}</Text>
                          <Text style={styles.miniStatLabel}>Deadline</Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* Departments Tab */}
              {activeTab === "Departments" && (
                <View style={styles.listContainer}>
                  <View style={{ width: '100%', paddingBottom: 16 }}>
                    <View style={[styles.editTableHeader, { backgroundColor: '#FFFFFF' }]}>
                      <Text style={[styles.editTableCol, { flex: 2.5, paddingLeft: 8 }]} numberOfLines={1}>Department Name</Text>
                      <Text style={[styles.editTableCol, { flex: 2, textAlign: 'center' }]} numberOfLines={1}>Employee Count</Text>
                      <Text style={[styles.editTableCol, { flex: 1, textAlign: 'center', minWidth: 60 }]} numberOfLines={1}>Actions</Text>
                    </View>

                    {filteredDepts.map((dept) => (
                      <View key={dept.id} style={styles.editTableRow}>
                        <Text style={[styles.editTableCell, { flex: 2.5, fontWeight: '600', color: '#0F172A', paddingLeft: 8 }]} numberOfLines={1} ellipsizeMode="tail">
                          {dept.name}
                        </Text>
                        <View style={{ flex: 2, alignItems: 'center' }}>
                          <View style={styles.countBadge}>
                            <Text style={styles.countText} numberOfLines={1}>{dept.employees} employees</Text>
                          </View>
                        </View>
                        <View style={{ flex: 1, alignItems: 'center', minWidth: 60 }}>
                          <Pressable onPress={() => handleDeleteDept(dept.id)}>
                            <Ionicons name="trash-outline" size={18} color="#EF4444" />
                          </Pressable>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Positions Tab */}
              {activeTab === "Positions" && (
                <View style={styles.listContainer}>
                  <View style={{ width: '100%', paddingBottom: 16 }}>
                    <View style={[styles.editTableHeader, { backgroundColor: '#FFFFFF' }]}>
                      <Text style={[styles.editTableCol, { flex: 2.5, paddingLeft: 8 }]} numberOfLines={1}>Position Title</Text>
                      <Text style={[styles.editTableCol, { flex: 2, textAlign: 'center' }]} numberOfLines={1}>Department</Text>
                      <Text style={[styles.editTableCol, { flex: 1, textAlign: 'center', minWidth: 60 }]} numberOfLines={1}>Actions</Text>
                    </View>

                    {filteredPositions.map((pos) => (
                      <View key={pos.id} style={styles.editTableRow}>
                        <Text style={[styles.editTableCell, { flex: 2.5, fontWeight: '600', color: '#0F172A', paddingLeft: 8 }]} numberOfLines={1} ellipsizeMode="tail">
                          {pos.title}
                        </Text>
                        <View style={{ flex: 2, alignItems: 'center' }}>
                          <Text style={[styles.editTableCell, { color: '#64748B' }]} numberOfLines={1} ellipsizeMode="tail">
                            {pos.department}
                          </Text>
                        </View>
                        <View style={{ flex: 1, alignItems: 'center', minWidth: 60 }}>
                          <Pressable onPress={() => handleDeletePos(pos.id)}>
                            <Ionicons name="trash-outline" size={18} color="#EF4444" />
                          </Pressable>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {((activeTab === "Templates" && filteredTemplates.length === 0) ||
                (activeTab === "Departments" && filteredDepts.length === 0) ||
                (activeTab === "Positions" && filteredPositions.length === 0)) && (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyStateText}>No items found.</Text>
                  </View>
                )}
            </View>
          </ScrollView>
        </View>
      </View>

      {/* Create Template Modal */}
      <Modal visible={isTemplateModalVisible} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Create New Onboarding Template</Text>
                <Text style={styles.modalSubtitle}>Set up a new template for employee onboarding</Text>
              </View>
              <Pressable onPress={() => setIsTemplateModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </Pressable>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Template Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Senior Developer Onboarding"
                value={newTemplate.name}
                onChangeText={(text) => setNewTemplate({ ...newTemplate, name: text })}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Department</Text>
              <Pressable
                style={styles.selectInput}
                onPress={() => setPickerType("department")}
              >
                <Text style={[styles.selectInputText, !newTemplate.department && { color: "#94A3B8" }]}>
                  {newTemplate.department || "Select department"}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#94A3B8" />
              </Pressable>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Position</Text>
              <Pressable
                style={styles.selectInput}
                onPress={() => setPickerType("position")}
              >
                <Text style={[styles.selectInputText, !newTemplate.position && { color: "#94A3B8" }]}>
                  {newTemplate.position || "Select position"}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#94A3B8" />
              </Pressable>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Deadline (days)</Text>
              <View style={styles.spinbox}>
                <Pressable
                  style={styles.spinButton}
                  onPress={() => adjustDeadline(-1)}
                >
                  <Ionicons name="remove" size={20} color="#1E3A8A" />
                </Pressable>
                <Text style={styles.spinValue}>{newTemplate.deadline}</Text>
                <Pressable
                  style={styles.spinButton}
                  onPress={() => adjustDeadline(1)}
                >
                  <Ionicons name="add" size={20} color="#1E3A8A" />
                </Pressable>
              </View>
            </View>

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => setIsTemplateModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.createButton, (!newTemplate.name || !newTemplate.department || !newTemplate.position) && { opacity: 0.5 }]}
                onPress={handleCreateTemplate}
              >
                <MaterialCommunityIcons name="content-save-outline" size={18} color="#FFFFFF" />
                <Text style={styles.createButtonText}>Create Template</Text>
              </Pressable>
            </View>

            {/* Nested Picker Overlay */}
            {renderPickerOverlay()}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Department Modal */}
      <Modal visible={isDeptModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Add New Department</Text>
                <Text style={styles.modalSubtitle}>Create a new organizational unit</Text>
              </View>
              <Pressable onPress={() => setIsDeptModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </Pressable>
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Department Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Engineering"
                value={newDeptName}
                onChangeText={setNewDeptName}
              />
            </View>
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelButton} onPress={() => setIsDeptModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.createButton} onPress={handleCreateDepartment}>
                <Text style={styles.createButtonText}>Add Department</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Position Modal */}
      <Modal visible={isPosModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Add New Position</Text>
                <Text style={styles.modalSubtitle}>Define a new job role</Text>
              </View>
              <Pressable onPress={() => setIsPosModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </Pressable>
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Position Title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Senior Frontend Developer"
                value={newPos.title}
                onChangeText={(text) => setNewPos({ ...newPos, title: text })}
              />
            </View>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Department</Text>
              <Pressable style={styles.selectInput} onPress={() => setPickerType("pos_department")}>
                <Text style={{ color: newPos.department ? "#0F172A" : "#94A3B8" }}>
                  {newPos.department || "Select department"}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#94A3B8" />
              </Pressable>
            </View>
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelButton} onPress={() => setIsPosModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.createButton} onPress={handleCreatePosition}>
                <Text style={styles.createButtonText}>Add Position</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Template Modal Output */}
      {renderEditTemplateModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F1F5F9",
  },
  layout: {
    flex: 1,
    flexDirection: "row",
  },
  mainContent: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  heroCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "800",
    color: "rgba(255,255,255,0.7)",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: "rgba(255,255,255,0.8)",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    flex: 1,
    minWidth: 150,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0F172A",
  },
  statLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 4,
  },
  statHelper: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
  },
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 16,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#E2E8F0",
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  activeTabText: {
    color: "#0F172A",
    fontWeight: "800",
  },
  searchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: "#0F172A",
  },
  addButton: {
    backgroundColor: "#0F172A",
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 6,
  },
  listContainer: {
    gap: 12,
  },
  templateCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  templateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  templateName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  templateMeta: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  templateStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
  },
  miniStat: {
    alignItems: "center",
    flex: 1,
  },
  miniStatValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 2,
  },
  miniStatLabel: {
    fontSize: 11,
    color: "#94A3B8",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
  },
  emptyStateText: {
    color: "#94A3B8",
    fontSize: 14,
    fontWeight: "600",
  },

  // Departments Tab Styles
  deptCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  deptHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deptName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  countBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    minWidth: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
  },

  // Table Styles
  tableHeader: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    marginBottom: 4,
  },
  columnHeader: {
    fontSize: 13,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  rowItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
    fontSize: 14,
    color: "#111827",
  },
  selectInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 48,
  },
  selectInputText: {
    fontSize: 14,
    color: "#111827",
  },
  spinbox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 8,
    height: 48,
    justifyContent: "space-between",
  },
  spinButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  spinValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#475569",
  },
  createButton: {
    flex: 1.5,
    flexDirection: "row",
    backgroundColor: "#0F172A",
    borderRadius: 12,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  createButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  // Picker Styles
  pickerOverlay: {
    backgroundColor: "rgba(0,0,0,0.1)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  pickerSheet: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 4,
    paddingVertical: 8,
    maxHeight: "60%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  pickerHeader: {
    display: "none",
  },
  pickerItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  pickerItemText: {
    fontSize: 15,
    color: "#0F172A",
    fontWeight: "500",
  },
  editTabBar: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    marginHorizontal: 24,
    marginBottom: 20,
    padding: 6,
  },
  editTabItem: {
    flex: 1,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  editTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  editTabLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  editTabLabelActive: {
    color: '#0F172A',
    fontWeight: '700',
  },
  editTableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  editTableCol: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: 0.5,
  },
  editTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  editTableCell: {
    fontSize: 14,
  },
  requiredBadge: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  requiredBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  optionalBadge: {
    backgroundColor: '#E2E8F0',
  },
  optionalBadgeText: {
    color: '#475569',
  },
  addNewContainer: {
    marginTop: 16,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 12,
    padding: 16,
  },
  addNewTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  addNewRow: {
    flexDirection: 'row',
    gap: 12,
  },
  addNewInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  addNewBtn: {
    backgroundColor: '#0F172A',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addNewBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  editModalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FAFAFA',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  modalCancelBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  modalCancelBtnText: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '600',
  },
  modalSaveBtn: {
    backgroundColor: '#0F172A',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalSaveBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  }
});
