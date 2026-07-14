import React, { useState, useEffect, useCallback } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Modal } from "react-native";
import { MessageSquare, FileText, Send, ChevronDown, ChevronUp, User, ExternalLink, CheckCircle, Check, RefreshCw, X } from "lucide-react-native";
import StatusBadge from "../../components/ui/StatusBadge";
import Card from "../../components/ui/Card";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
import { revisionService } from "../../services/revisions";
import { getApiErrorMessage, BASE_URL } from "../../services/api";
import * as WebBrowser from "expo-web-browser";
import { useLocalSearchParams } from "expo-router";

const formatPdfUrl = (url: string) => {
  if (!url) return "";
  const origin = BASE_URL.replace("/api", "");
  return url
    .replace("http://localhost:8000", origin)
    .replace("http://127.0.0.1:8000", origin)
    .replace("https://localhost:8000", origin)
    .replace("https://127.0.0.1:8000", origin);
};

const decisionOptions = [
  { value: "approved", label: "Disetujui", description: "Dokumen diterima tanpa revisi", bg: "bg-green-50 border-green-200", activeBg: "bg-green-600 border-green-600", textColor: "text-green-800", activeTextColor: "text-white" },
  { value: "revision_minor", label: "Revisi Minor", description: "Perlu perbaikan kecil", bg: "bg-yellow-50 border-yellow-200", activeBg: "bg-yellow-500 border-yellow-500", textColor: "text-yellow-800", activeTextColor: "text-white" },
  { value: "revision_major", label: "Revisi Mayor", description: "Perlu perbaikan signifikan", bg: "bg-orange-50 border-orange-200", activeBg: "bg-orange-500 border-orange-500", textColor: "text-orange-800", activeTextColor: "text-white" },
  { value: "rejected", label: "Tidak Disetujui", description: "Dokumen ditolak", bg: "bg-red-50 border-red-200", activeBg: "bg-red-600 border-red-600", textColor: "text-red-800", activeTextColor: "text-white" },
];

const getDecisionBgColor = (val: string) => {
  switch (val) {
    case "approved": return "bg-green-50 border-green-200";
    case "revision_minor": return "bg-yellow-50 border-yellow-200";
    case "revision_major": return "bg-orange-50 border-orange-200";
    case "rejected": return "bg-red-50 border-red-200";
    default: return "bg-gray-50 border-gray-200";
  }
};

const getDecisionTextColor = (val: string) => {
  switch (val) {
    case "approved": return "text-green-800";
    case "revision_minor": return "text-yellow-800";
    case "revision_major": return "text-orange-800";
    case "rejected": return "text-red-800";
    default: return "text-gray-800";
  }
};

const getDecisionLabel = (val: string) => {
  switch (val) {
    case "approved": return "Disetujui";
    case "revision_minor": return "Revisi Minor";
    case "revision_major": return "Revisi Mayor";
    case "rejected": return "Tidak Disetujui";
    default: return "";
  }
};



export default function RevisionScreen() {
  const { role } = useAuth();
  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top', 'left', 'right']}>
      {role === "lecturer" ? <LecturerView /> : <StudentView />}
    </SafeAreaView>
  );
}

function StudentView() {
  const [threads, setThreads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [replyTexts, setReplyTexts] = useState<Record<number, string>>({});
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<Record<number, 'chat' | 'pdf'>>({});
  const [activeFilter, setActiveFilter] = useState<'all' | 'open' | 'resolved'>('all');

  const fetchThreads = useCallback(async () => {
    try {
      const res = await revisionService.list();
      const fetchedThreads = res.data.data.threads || [];
      setThreads(fetchedThreads);
      setExpandedId(prev => {
        if (prev !== null) return prev;
        return fetchedThreads.length > 0 ? fetchedThreads[0].id : null;
      });
    } catch {} finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchThreads(); }, [fetchThreads]);

  const handleSendComment = async (threadId: number) => {
    const text = replyTexts[threadId]?.trim();
    if (!text) return;
    setSendingId(threadId);
    try {
      await revisionService.addComment(threadId, text);
      setReplyTexts((prev) => ({ ...prev, [threadId]: "" }));
      fetchThreads();
    } catch (err: any) {
      alert(getApiErrorMessage(err));
    } finally {
      setSendingId(null);
    }
  };

  if (loading) {
    return <View className="flex-1 justify-center items-center"><ActivityIndicator size="large" color="#2563EB" /></View>;
  }

  const filteredThreads = threads.filter((t) => {
    if (activeFilter === "open") return !t.resolved;
    if (activeFilter === "resolved") return t.resolved;
    return true;
  });

  const revCount = threads.filter(t => t.docStatus === "revision").length;
  const pendCount = threads.filter(t => t.docStatus === "pending").length;
  const appCount = threads.filter(t => t.docStatus === "approved").length;

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchThreads(); }} colors={["#2563EB"]} />}>
      <View className="px-5 pt-2 pb-6">
        <View className="mb-4">
          <Text className="text-2xl text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Revisi & Feedback</Text>
          <View className="flex-row gap-2 mt-2 mb-4">
            <StatusBadge status="revision" label={`${revCount} revisi`} />
            <StatusBadge status="pending" label={`${pendCount} menunggu`} />
            <StatusBadge status="approved" label={`${appCount} disetujui`} />
          </View>
        </View>

        {/* Filter Selector
        <View className="flex-row gap-2 mb-4 bg-gray-100 p-1 rounded-xl">
          {[
            { key: "all", label: "Semua" },
            { key: "open", label: "Terbuka" },
            { key: "resolved", label: "Selesai" }
          ].map((f) => {
            const isSelected = activeFilter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                onPress={() => setActiveFilter(f.key as any)}
                className={`flex-1 py-2 rounded-lg items-center ${isSelected ? "bg-white" : ""}`}
                style={isSelected ? { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1 } : undefined}
              >
                <Text className={`text-xs font-semibold ${isSelected ? "text-blue-600" : "text-gray-500"}`}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View> */}

        {filteredThreads.length === 0 && (
          <Card className="items-center py-8">
            <MessageSquare size={40} color="#D1D5DB" />
            <Text className="text-gray-500 mt-3 text-center" style={{ fontFamily: "Inter_500Medium" }}>Tidak ada revisi .</Text>
          </Card>
        )}

        {filteredThreads.map((thread) => {
          const isExpanded = expandedId === thread.id;
          const currentSubTab = activeSubTab[thread.id] || 'chat';
          
          return (
            <Card key={thread.id} className="mb-3">
              <TouchableOpacity onPress={() => setExpandedId(isExpanded ? null : thread.id)} className="flex-row items-start justify-between">
                <View className="flex-1 mr-2">
                  <View className="flex-row items-center gap-2 mb-1 flex-wrap">
                    <View className="px-2 py-0.5 bg-gray-100 rounded">
                      <Text className="text-xs text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>{thread.docType}</Text>
                    </View>
                    {thread.decision ? (
                      <View className={`px-2.5 py-1 rounded-full border ${getDecisionBgColor(thread.decision.decision)}`}>
                        <Text className={`text-xs font-semibold ${getDecisionTextColor(thread.decision.decision)}`} style={{ fontFamily: "Inter_600SemiBold" }}>
                          {getDecisionLabel(thread.decision.decision)}
                        </Text>
                      </View>
                    ) : (
                      <StatusBadge status={thread.docStatus} />
                    )}
                    {thread.resolved && (
                      <View className="flex-row items-center gap-0.5 bg-green-50 px-2 py-0.5 rounded border border-green-200">
                        <Check size={10} color="#16A34A" />
                        <Text className="text-[10px] text-green-700 font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Selesai</Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-sm text-gray-900 mt-1" style={{ fontFamily: "Inter_600SemiBold" }}>{thread.docTitle}</Text>
                  <Text className="text-xs text-gray-500 mt-1" style={{ fontFamily: "Inter_400Regular" }}>{thread.comments.length} komentar • {thread.docDate}</Text>
                </View>
                {isExpanded ? <ChevronUp size={18} color="#9CA3AF" /> : <ChevronDown size={18} color="#9CA3AF" />}
              </TouchableOpacity>

              {isExpanded && (
                <View className="mt-4 pt-4 border-t border-gray-100">
                  {/* Segmented Control / Tab Switcher */}
                  <View className="flex-row bg-gray-50 p-1 rounded-xl mb-4">
                    <TouchableOpacity
                      onPress={() => setActiveSubTab(prev => ({ ...prev, [thread.id]: 'chat' }))}
                      className={`flex-1 py-1.5 rounded-lg items-center ${currentSubTab === 'chat' ? "bg-white" : ""}`}
                      style={currentSubTab === 'chat' ? { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1 } : undefined}
                    >
                      <Text className={`text-xs font-semibold ${currentSubTab === 'chat' ? "text-blue-600" : "text-gray-500"}`}>Chat & Feedback</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => setActiveSubTab(prev => ({ ...prev, [thread.id]: 'pdf' }))}
                      className={`flex-1 py-1.5 rounded-lg items-center ${currentSubTab === 'pdf' ? "bg-white" : ""}`}
                      style={currentSubTab === 'pdf' ? { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1 } : undefined}
                    >
                      <Text className={`text-xs font-semibold ${currentSubTab === 'pdf' ? "text-blue-600" : "text-gray-500"}`}>Lihat PDF</Text>
                    </TouchableOpacity>
                  </View>

                  {currentSubTab === 'chat' ? (
                    <View>
                      {thread.decision && (
                        <View className={`p-4 rounded-xl border mb-4 ${getDecisionBgColor(thread.decision.decision)}`}>
                          <Text className={`text-xs font-bold ${getDecisionTextColor(thread.decision.decision)}`} style={{ fontFamily: "Inter_700Bold" }}>
                            Keputusan Review: {getDecisionLabel(thread.decision.decision)}
                          </Text>
                          {thread.decision.feedback ? (
                            <Text className={`text-sm mt-1.5 ${getDecisionTextColor(thread.decision.decision)}`} style={{ fontFamily: "Inter_400Regular" }}>
                              Catatan: {thread.decision.feedback}
                            </Text>
                          ) : null}
                        </View>
                      )}
                      {/* Message History */}
                      {thread.comments.map((c: any) => {
                        const isLecturer = c.author === "lecturer";
                        return (
                          <View key={c.id} className={`mb-3 ${isLecturer ? "" : "items-end"}`}>
                            <View className={`max-w-[85%] ${isLecturer ? "bg-gray-50 border border-gray-200" : "bg-blue-50 border border-blue-100"} rounded-2xl px-4 py-2.5`}>
                              <View className="flex-row items-center gap-2 mb-1.5">
                                <View className={`w-6 h-6 rounded-full items-center justify-center ${isLecturer ? "bg-green-600" : "bg-blue-600"}`}>
                                  <User size={11} color="#FFF" />
                                </View>
                                <Text className="text-xs text-gray-900" style={{ fontFamily: "Inter_600SemiBold" }}>{c.name}</Text>
                                {isLecturer && (
                                  <View className="bg-blue-600 px-1.5 py-0.5 rounded">
                                    <Text className="text-[9px] text-white" style={{ fontFamily: "Inter_600SemiBold" }}>Dosen</Text>
                                  </View>
                                )}
                              </View>
                              <Text className="text-sm text-gray-800" style={{ fontFamily: "Inter_400Regular" }}>{c.text}</Text>
                              <Text className="text-[10px] text-gray-400 mt-1" style={{ fontFamily: "Inter_400Regular" }}>{c.time}</Text>
                            </View>
                          </View>
                        );
                      })}

                      {/* Reply Input or Resolved Banner */}
                      {thread.resolved ? (
                        <View className="flex-row items-center justify-center bg-green-50 border border-green-200 p-3 rounded-xl mt-2">
                          <CheckCircle size={16} color="#16A34A" />
                          <Text className="text-xs text-green-700 ml-1.5" style={{ fontFamily: "Inter_600SemiBold" }}>
                            Revisi ini telah ditandai selesai.
                          </Text>
                        </View>
                      ) : (
                        <View className="flex-row items-center gap-2 mt-2">
                          <TextInput
                            value={replyTexts[thread.id] || ""}
                            onChangeText={(text) => setReplyTexts((prev) => ({ ...prev, [thread.id]: text }))}
                            placeholder="Tulis komentar..."
                            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl bg-white text-sm"
                            placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }}
                          />
                          <TouchableOpacity
                            onPress={() => handleSendComment(thread.id)}
                            disabled={sendingId === thread.id}
                            className="w-10 h-10 bg-blue-600 rounded-xl items-center justify-center"
                            style={{ opacity: sendingId === thread.id ? 0.5 : 1 }}
                          >
                            <Send size={16} color="#FFF" />
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  ) : (
                    /* PDF Preview Sub-Tab */
                    <View className="bg-gray-50 border border-gray-200 rounded-2xl p-5 items-center">
                      <View className="w-14 h-14 bg-red-50 rounded-2xl items-center justify-center mb-3">
                        <FileText size={32} color="#EF4444" />
                      </View>
                      <Text className="text-sm text-gray-900 text-center" style={{ fontFamily: "Inter_600SemiBold" }}>
                        {thread.docTitle}
                      </Text>
                      <Text className="text-xs text-gray-500 text-center mt-1 mb-4" style={{ fontFamily: "Inter_400Regular" }}>
                        Tipe: {thread.docType} • Tanggal: {thread.docDate}
                      </Text>
                      {thread.pdfUrl ? (
                        <TouchableOpacity
                          onPress={() => WebBrowser.openBrowserAsync(formatPdfUrl(thread.pdfUrl))}
                          className="flex-row items-center justify-center gap-2 px-5 py-3 bg-blue-600 rounded-xl w-full"
                        >
                          <ExternalLink size={16} color="#FFF" />
                          <Text className="text-sm text-white font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>
                            Buka Dokumen PDF
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <Text className="text-xs text-gray-400 italic text-center" style={{ fontFamily: "Inter_400Regular" }}>
                          Tidak ada file PDF terlampir.
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              )}
            </Card>
          );
        })}
      </View>
    </ScrollView>
  );
}

function LecturerView() {
  const { studentId } = useLocalSearchParams<{ studentId?: string }>();
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [threads, setThreads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [threadsLoading, setThreadsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [replyTexts, setReplyTexts] = useState<Record<number, string>>({});
  const [sendingId, setSendingId] = useState<number | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<Record<number, 'chat' | 'pdf'>>({});
  const [activeFilter, setActiveFilter] = useState<'all' | 'open' | 'resolved'>('all');

  // Decision Modal States
  const [isDecisionModalVisible, setIsDecisionModalVisible] = useState(false);
  const [selectedSubForDecision, setSelectedSubForDecision] = useState<any>(null);
  const [decisionChoice, setDecisionChoice] = useState<string | null>(null);
  const [decisionFeedback, setDecisionFeedback] = useState("");
  const [submittingDecision, setSubmittingDecision] = useState(false);

  const handleOpenDecisionModal = (thread: any) => {
    setSelectedSubForDecision(thread);
    setDecisionChoice(thread.decision?.decision || null);
    setDecisionFeedback(thread.decision?.feedback || "");
    setIsDecisionModalVisible(true);
  };

  const handleCloseDecisionModal = () => {
    setIsDecisionModalVisible(false);
    setSelectedSubForDecision(null);
    setDecisionChoice(null);
    setDecisionFeedback("");
  };

  const handleSubmitDecision = async () => {
    if (!selectedSubForDecision || !decisionChoice) return;
    setSubmittingDecision(true);
    try {
      await revisionService.submitDecision(
        selectedSubForDecision.id,
        decisionChoice,
        decisionFeedback
      );
      handleCloseDecisionModal();
      if (selectedStudentId) {
        const res = await revisionService.list(selectedStudentId);
        setThreads(res.data.data.threads || []);
      }
    } catch (err: any) {
      alert(getApiErrorMessage(err));
    } finally {
      setSubmittingDecision(false);
    }
  };

  const fetchStudents = useCallback(async () => {
    try {
      const res = await revisionService.list();
      setStudents(res.data.data.students || []);
    } catch {} finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  useEffect(() => {
    if (studentId && students.length > 0) {
      const sId = Number(studentId);
      if (students.some(s => s.id === sId)) {
        selectStudent(sId);
      }
    }
  }, [studentId, students]);

  const selectStudent = async (id: number) => {
    setSelectedStudentId(id);
    setThreadsLoading(true);
    setExpandedId(null);
    setReplyTexts({});
    setActiveSubTab({});
    setActiveFilter('all');
    try {
      const res = await revisionService.list(id);
      const fetchedThreads = res.data.data.threads || [];
      setThreads(fetchedThreads);
      if (fetchedThreads.length > 0) {
        setExpandedId(fetchedThreads[0].id);
      }
    } catch {} finally { setThreadsLoading(false); }
  };

  const handleSendComment = async (threadId: number) => {
    const text = replyTexts[threadId]?.trim();
    if (!text) return;
    setSendingId(threadId);
    try {
      await revisionService.addComment(threadId, text);
      setReplyTexts((prev) => ({ ...prev, [threadId]: "" }));
      if (selectedStudentId) {
        const res = await revisionService.list(selectedStudentId);
        setThreads(res.data.data.threads || []);
      }
    } catch (err: any) {
      alert(getApiErrorMessage(err));
    } finally {
      setSendingId(null);
    }
  };

  const handleToggleResolve = async (threadId: number) => {
    try {
      await revisionService.toggleResolve(threadId);
      if (selectedStudentId) {
        const res = await revisionService.list(selectedStudentId);
        setThreads(res.data.data.threads || []);
      }
    } catch (err: any) {
      alert(getApiErrorMessage(err));
    }
  };

  if (loading) {
    return <View className="flex-1 justify-center items-center"><ActivityIndicator size="large" color="#2563EB" /></View>;
  }

  const filteredThreads = threads.filter((t) => {
    if (activeFilter === "open") return !t.resolved;
    if (activeFilter === "resolved") return t.resolved;
    return true;
  });

  if (selectedStudentId !== null) {
    const student = students.find(s => s.id === selectedStudentId);
    return (
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-2 pb-6">
          <View className="flex-row items-center gap-3 mb-6 bg-white p-4 rounded-2xl border border-gray-200"
            style={{ shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 }}>
            <TouchableOpacity onPress={() => { setSelectedStudentId(null); setThreads([]); }} 
              className="w-10 h-10 bg-gray-100 rounded-xl items-center justify-center flex-shrink-0">
               <ChevronDown style={{ transform: [{ rotate: "90deg" }] }} size={20} color="#4B5563" />
            </TouchableOpacity>
            
            <View className="w-11 h-11 rounded-xl items-center justify-center flex-shrink-0" 
              style={{ backgroundColor: "#3B82F6", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 }}>
              <Text className="text-white text-sm" style={{ fontFamily: "Inter_700Bold" }}>{student?.initials || "?"}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-base text-gray-900" style={{ fontFamily: "Inter_700Bold" }} numberOfLines={1}>{student?.name}</Text>
              <Text className="text-xs text-gray-500" style={{ fontFamily: "Inter_500Medium" }}>{student?.nim}</Text>
            </View>
          </View>

          {threadsLoading ? (
            <ActivityIndicator size="large" color="#2563EB" />
          ) : (
            <>
              {/* Filter Selector */}
              {/* <View className="flex-row gap-2 mb-4 bg-gray-100 p-1 rounded-xl">
                {[
                  { key: "all", label: "Semua" },
                  { key: "open", label: "Terbuka" },
                  { key: "resolved", label: "Selesai" }
                ].map((f) => {
                  const isSelected = activeFilter === f.key;
                  return (
                    <TouchableOpacity
                      key={f.key}
                      onPress={() => setActiveFilter(f.key as any)}
                      className={`flex-1 py-2 rounded-lg items-center ${isSelected ? "bg-white" : ""}`}
                      style={isSelected ? { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1 } : undefined}
                    >
                      <Text className={`text-xs font-semibold ${isSelected ? "text-blue-600" : "text-gray-500"}`}>
                        {f.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View> */}


              

              {filteredThreads.length === 0 && (
                <Card className="items-center py-8">
                  <MessageSquare size={40} color="#D1D5DB" />
                  <Text className="text-gray-500 mt-3 text-center" style={{ fontFamily: "Inter_500Medium" }}>Tidak ada revisi untuk filter ini.</Text>
                </Card>
              )}

             

              {filteredThreads.map((thread) => {
                const isExpanded = expandedId === thread.id;
                const currentSubTab = activeSubTab[thread.id] || 'chat';
                
                return (
                  <Card key={thread.id} className="mb-3">
                    <TouchableOpacity onPress={() => setExpandedId(isExpanded ? null : thread.id)} className="flex-row items-start justify-between">
                      <View className="flex-1 mr-2">
                        <View className="flex-row items-center gap-2 mb-1 flex-wrap">
                          <View className="px-2 py-0.5 bg-gray-100 rounded">
                            <Text className="text-xs text-gray-700" style={{ fontFamily: "Inter_500Medium" }}>{thread.docType}</Text>
                          </View>
                          {thread.decision ? (
                            <View className={`px-2.5 py-1 rounded-full border ${getDecisionBgColor(thread.decision.decision)}`}>
                              <Text className={`text-xs font-semibold ${getDecisionTextColor(thread.decision.decision)}`} style={{ fontFamily: "Inter_600SemiBold" }}>
                                {getDecisionLabel(thread.decision.decision)}
                              </Text>
                            </View>
                          ) : (
                            <StatusBadge status={thread.docStatus} />
                          )}
                          {thread.resolved && (
                            <View className="flex-row items-center gap-0.5 bg-green-50 px-2 py-0.5 rounded border border-green-200">
                              <Check size={10} color="#16A34A" />
                              <Text className="text-[10px] text-green-700 font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Selesai</Text>
                            </View>
                          )}
                        </View>
                        <Text className="text-sm text-gray-900 mt-1" style={{ fontFamily: "Inter_600SemiBold" }}>{thread.docTitle}</Text>
                        <Text className="text-xs text-gray-500 mt-1" style={{ fontFamily: "Inter_400Regular" }}>{thread.comments.length} komentar • {thread.docDate}</Text>
                      </View>
                      {isExpanded ? <ChevronUp size={18} color="#9CA3AF" /> : <ChevronDown size={18} color="#9CA3AF" />}
                    </TouchableOpacity>

                    {isExpanded && (
                      <View className="mt-4 pt-4 border-t border-gray-100">
                        {/* Segmented Control / Tab Switcher */}
                        <View className="flex-row bg-gray-50 p-1 rounded-xl mb-4">
                          <TouchableOpacity
                            onPress={() => setActiveSubTab(prev => ({ ...prev, [thread.id]: 'chat' }))}
                            className={`flex-1 py-1.5 rounded-lg items-center ${currentSubTab === 'chat' ? "bg-white" : ""}`}
                            style={currentSubTab === 'chat' ? { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1 } : undefined}
                          >
                            <Text className={`text-xs font-semibold ${currentSubTab === 'chat' ? "text-blue-600" : "text-gray-500"}`}>Chat & Feedback</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => setActiveSubTab(prev => ({ ...prev, [thread.id]: 'pdf' }))}
                            className={`flex-1 py-1.5 rounded-lg items-center ${currentSubTab === 'pdf' ? "bg-white" : ""}`}
                            style={currentSubTab === 'pdf' ? { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2, elevation: 1 } : undefined}
                          >
                            <Text className={`text-xs font-semibold ${currentSubTab === 'pdf' ? "text-blue-600" : "text-gray-500"}`}>Lihat PDF</Text>
                          </TouchableOpacity>
                        </View>

                        {currentSubTab === 'chat' ? (
                          <View>
                            {thread.decision && (
                              <View className={`p-4 rounded-xl border mb-4 ${getDecisionBgColor(thread.decision.decision)}`}>
                                <Text className={`text-xs font-bold ${getDecisionTextColor(thread.decision.decision)}`} style={{ fontFamily: "Inter_700Bold" }}>
                                  Keputusan Review Anda: {getDecisionLabel(thread.decision.decision)}
                                </Text>
                                {thread.decision.feedback ? (
                                  <Text className={`text-sm mt-1.5 ${getDecisionTextColor(thread.decision.decision)}`} style={{ fontFamily: "Inter_400Regular" }}>
                                    Catatan: {thread.decision.feedback}
                                  </Text>
                                ) : null}
                              </View>
                            )}
                            {/* Message History */}
                            {thread.comments.map((c: any) => {
                              const isLecturer = c.author === "lecturer";
                              return (
                                <View key={c.id} className={`mb-3 ${isLecturer ? "" : "items-end"}`}>
                                  <View className={`max-w-[85%] ${isLecturer ? "bg-blue-50 border border-blue-100" : "bg-gray-50 border border-gray-200"} rounded-2xl px-4 py-2.5`}>
                                    <View className="flex-row items-center gap-2 mb-1.5">
                                      <View className={`w-6 h-6 rounded-full items-center justify-center ${isLecturer ? "bg-blue-600" : "bg-green-600"}`}>
                                        <User size={11} color="#FFF" />
                                      </View>
                                      <Text className="text-xs text-gray-900" style={{ fontFamily: "Inter_600SemiBold" }}>{c.name}</Text>
                                      {isLecturer && (
                                        <View className="bg-blue-600 px-1.5 py-0.5 rounded">
                                          <Text className="text-[9px] text-white" style={{ fontFamily: "Inter_600SemiBold" }}>Dosen</Text>
                                        </View>
                                      )}
                                    </View>
                                    <Text className="text-sm text-gray-800" style={{ fontFamily: "Inter_400Regular" }}>{c.text}</Text>
                                    <Text className="text-[10px] text-gray-400 mt-1" style={{ fontFamily: "Inter_400Regular" }}>{c.time}</Text>
                                  </View>
                                </View>
                              );
                            })}

                            {thread.comments.length === 0 && (
                              <Text className="text-xs text-gray-400 italic mb-4" style={{ fontFamily: "Inter_400Regular" }}>Belum ada komentar.</Text>
                            )}

                            {/* Reply Input + Action Buttons */}
                            <View className="mt-2 border-t border-gray-100 pt-3">
                              {!thread.resolved && (
                                <View className="flex-row items-center gap-2 mb-3">
                                  <TextInput
                                    value={replyTexts[thread.id] || ""}
                                    onChangeText={(text) => setReplyTexts((prev) => ({ ...prev, [thread.id]: text }))}
                                    placeholder="Balas komentar..."
                                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl bg-white text-sm"
                                    placeholderTextColor="#9CA3AF" style={{ fontFamily: "Inter_400Regular" }}
                                  />
                                  <TouchableOpacity
                                    onPress={() => handleSendComment(thread.id)}
                                    disabled={sendingId === thread.id}
                                    className="w-10 h-10 bg-blue-600 rounded-xl items-center justify-center"
                                    style={{ opacity: sendingId === thread.id ? 0.5 : 1 }}
                                  >
                                    <Send size={16} color="#FFF" />
                                  </TouchableOpacity>
                                </View>
                              )}

                              <View className="flex-row justify-center items-center gap-2 mt-2">
                                {!thread.resolved && (
                                <TouchableOpacity
                                  onPress={() => handleOpenDecisionModal(thread)}
                                  className={`flex-row items-center justify-center gap-1.5 py-3 px-2 rounded-xl ${thread.decision 
                                      ? "bg-white border border-blue-300" 
                                      : "bg-blue-600"
                                  }`}
                                >
                                  <Text className={`text-xs font-semibold ${thread.decision ? "text-blue-700" : "text-white"}`} style={{ fontFamily: "Inter_600SemiBold" }}>
                                    {thread.decision ? "Ubah Keputusan Review" : "Berikan Keputusan Review"}
                                  </Text>
                                </TouchableOpacity>
                              )}

                              <TouchableOpacity
                                onPress={() => handleToggleResolve(thread.id)}
                                className={`flex-row px-2 items-center justify-center gap-1.5 py-3 rounded-xl border ${
                                  thread.resolved 
                                    ? "bg-white border-gray-300" 
                                    : "bg-green-50 border-green-200"
                                }`}
                              >
                                {thread.resolved ? (
                                  <>
                                    <RefreshCw size={14} color="#4B5563" />
                                    <Text className="text-xs text-gray-700 font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Buka Kembali Thread</Text>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle size={14} color="#16A34A" />
                                    <Text className="text-xs text-green-700 font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>Tandai Sebagai Selesai</Text>
                                  </>
                                )}
                              </TouchableOpacity>
                              </View>
                            </View>
                          </View>
                        ) : (
                          /* PDF Preview Sub-Tab */
                          <View className="bg-gray-50 border border-gray-200 rounded-2xl p-5 items-center">
                            <View className="w-14 h-14 bg-red-50 rounded-2xl items-center justify-center mb-3">
                              <FileText size={32} color="#EF4444" />
                            </View>
                            <Text className="text-sm text-gray-900 text-center" style={{ fontFamily: "Inter_600SemiBold" }}>
                              {thread.docTitle}
                            </Text>
                            <Text className="text-xs text-gray-500 text-center mt-1 mb-4" style={{ fontFamily: "Inter_400Regular" }}>
                              Tipe: {thread.docType} • Tanggal: {thread.docDate}
                            </Text>
                            {thread.pdfUrl ? (
                              <TouchableOpacity
                                onPress={() => WebBrowser.openBrowserAsync(formatPdfUrl(thread.pdfUrl))}
                                className="flex-row items-center justify-center gap-2 px-5 py-3 bg-blue-600 rounded-xl w-full"
                              >
                                <ExternalLink size={16} color="#FFF" />
                                <Text className="text-sm text-white font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>
                                  Buka Dokumen PDF
                                </Text>
                              </TouchableOpacity>
                            ) : (
                              <Text className="text-xs text-gray-400 italic text-center" style={{ fontFamily: "Inter_400Regular" }}>
                                Tidak ada file PDF terlampir.
                              </Text>
                            )}
                          </View>
                        )}
                      </View>
                    )}
                  </Card>
                );
              })}
            </>
          )}
        </View>

        <Modal
          visible={isDecisionModalVisible}
          transparent={true}
          animationType="fade"
          onRequestClose={handleCloseDecisionModal}
        >
          <View className="flex-1 bg-black/50 justify-center items-center p-4">
            <View className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-xl">
              {/* Header */}
              <View className="p-5 border-b border-gray-200 flex-row justify-between items-center bg-gray-50">
                <View className="flex-1 mr-2">
                  <Text className="text-gray-900 text-lg font-bold" style={{ fontFamily: "Inter_700Bold" }}>
                    Berikan Keputusan Review
                  </Text>
                  <Text className="text-gray-500 text-xs mt-0.5" style={{ fontFamily: "Inter_500Medium" }} numberOfLines={1}>
                    {selectedSubForDecision?.docTitle || ""}
                  </Text>
                </View>
                <TouchableOpacity onPress={handleCloseDecisionModal} className="p-1 rounded-lg bg-gray-100">
                  <X size={18} color="#4B5563" />
                </TouchableOpacity>
              </View>

              {/* Content */}
              <ScrollView className="p-5 max-h-[380px]" showsVerticalScrollIndicator={false}>
                <Text className="text-gray-700 text-xs font-semibold mb-3" style={{ fontFamily: "Inter_600SemiBold" }}>
                  Pilih Keputusan
                </Text>
                
                {/* Decision Grid */}
                <View className="flex-row flex-wrap justify-between gap-y-3 mb-4">
                  {decisionOptions.map((opt) => {
                    const isSelected = decisionChoice === opt.value;
                    return (
                      <TouchableOpacity
                        key={opt.value}
                        onPress={() => setDecisionChoice(opt.value)}
                        className={`w-[48%] p-3.5 rounded-2xl border-2 flex-col items-start ${
                          isSelected ? opt.activeBg : opt.bg
                        }`}
                      >
                        <Text
                          className={`text-xs font-bold ${
                            isSelected ? opt.activeTextColor : opt.textColor
                          }`}
                          style={{ fontFamily: "Inter_700Bold" }}
                        >
                          {opt.label}
                        </Text>
                        <Text
                          className={`text-[9px] mt-1 leading-relaxed ${
                            isSelected ? opt.activeTextColor : "text-gray-500"
                          }`}
                          style={{ fontFamily: "Inter_400Regular" }}
                        >
                          {opt.description}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Feedback Textarea */}
                <View className="mt-2 mb-4">
                  <Text className="text-gray-700 text-xs font-semibold mb-2" style={{ fontFamily: "Inter_600SemiBold" }}>
                    Catatan / Feedback
                  </Text>
                  <TextInput
                    value={decisionFeedback}
                    onChangeText={setDecisionFeedback}
                    placeholder="Tambahkan catatan..."
                    placeholderTextColor="#9CA3AF"
                    multiline={true}
                    numberOfLines={4}
                    editable={!!decisionChoice}
                    className={`w-full px-4 py-3 border border-gray-300 rounded-2xl text-sm min-h-[100px] text-gray-900 bg-white ${
                      !decisionChoice ? "bg-gray-50 opacity-60" : ""
                    }`}
                    style={{ textAlignVertical: "top", fontFamily: "Inter_400Regular" }}
                  />
                </View>
              </ScrollView>

              {/* Footer Actions */}
              <View className="p-5 border-t border-gray-200 flex-row justify-end gap-3 bg-gray-50">
                <TouchableOpacity
                  onPress={handleCloseDecisionModal}
                  className="px-5 py-3 rounded-2xl border border-gray-300 bg-white"
                >
                  <Text className="text-gray-700 text-sm font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>
                    Batal
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={handleSubmitDecision}
                  disabled={!decisionChoice || submittingDecision}
                  className={`px-5 py-3 rounded-2xl bg-blue-600 flex-row items-center justify-center ${
                    (!decisionChoice || submittingDecision) ? "opacity-50" : ""
                  }`}
                >
                  {submittingDecision ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <Text className="text-white text-sm font-semibold" style={{ fontFamily: "Inter_600SemiBold" }}>
                      Kirim Keputusan
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    );
  }

  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchStudents(); }} colors={["#2563EB"]} />}>
      <View className="px-5 pt-2 pb-6">
        <View className="mb-5 flex-row items-center justify-between">
          <View>
            <Text className="text-2xl text-gray-900" style={{ fontFamily: "Inter_700Bold" }}>Revisi & Feedback</Text>
            <Text className="text-xs text-gray-500 mt-1" style={{ fontFamily: "Inter_400Regular" }}>Pilih mahasiswa bimbingan untuk melihat dokumen</Text>
          </View>
          <View className="bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
            <Text className="text-blue-700 text-xs" style={{ fontFamily: "Inter_600SemiBold" }}>{students.length} Mhs</Text>
          </View>
        </View>

        {students.length === 0 && (
          <Card className="items-center py-8">
            <User size={40} color="#D1D5DB" />
            <Text className="text-gray-500 mt-3 text-center" style={{ fontFamily: "Inter_500Medium" }}>Belum ada mahasiswa bimbingan.</Text>
          </Card>
        )}


        {students.map((s) => (
          <TouchableOpacity key={s.id} onPress={() => selectStudent(s.id)}
            className="bg-white rounded-2xl border border-gray-200/80 p-5 mb-4 active:bg-gray-50 flex-row items-center"
            style={{ shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 }}>
            
            <View className="flex-1">
              <View className="flex-row items-start gap-3.5 mb-3.5">
                <View className="relative">
                  <View className="w-12 h-12 rounded-xl items-center justify-center" 
                    style={{ backgroundColor: "#3B82F6", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 }}>
                    <Text className="text-white text-base" style={{ fontFamily: "Inter_700Bold" }}>{s.initials || "?"}</Text>
                  </View>
                  {s.unread > 0 && (
                    <View className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 rounded-full border-2 border-white items-center justify-center">
                      <Text className="text-white" style={{ fontSize: 10, fontFamily: "Inter_700Bold" }}>{s.unread}</Text>
                    </View>
                  )}
                </View>
                
                <View className="flex-1 justify-center">
                  <Text className="text-base text-gray-900 mb-0.5" style={{ fontFamily: "Inter_700Bold" }} numberOfLines={1}>{s.name}</Text>
                  <Text className="text-xs text-gray-500" style={{ fontFamily: "Inter_500Medium" }}>{s.nim}</Text>
                </View>
              </View>

              <Text className="text-sm text-gray-600 mb-3.5 leading-5" style={{ fontFamily: "Inter_400Regular" }} numberOfLines={2}>
                {s.title || "Belum ada judul skripsi"}
              </Text>

              <View className="flex-row gap-2 flex-wrap mb-3.5">
                <View className="px-2 py-1 bg-gray-100 rounded-lg">
                  <Text className="text-xs text-gray-600" style={{ fontFamily: "Inter_500Medium" }}>{s.totalDocs} dokumen</Text>
                </View>
                {s.pendingCount > 0 && (
                  <View className="px-2 py-1 bg-blue-50 border border-blue-100 rounded-lg">
                    <Text className="text-xs text-blue-700" style={{ fontFamily: "Inter_500Medium" }}>{s.pendingCount} menunggu</Text>
                  </View>
                )}
                {s.revisionCount > 0 && (
                  <View className="px-2 py-1 bg-yellow-50 border border-yellow-100 rounded-lg">
                    <Text className="text-xs text-yellow-700" style={{ fontFamily: "Inter_500Medium" }}>{s.revisionCount} revisi</Text>
                  </View>
                )}
              </View>

              <View className="border-t border-gray-100 pt-3 flex-row items-center justify-between">
                <Text className="text-xs text-gray-400 flex-1 mr-2" style={{ fontFamily: "Inter_400Regular" }} numberOfLines={1}>
                  <Text style={{ fontFamily: "Inter_600SemiBold" }}>Terakhir:</Text> {s.lastMsg || "-"}
                </Text>
                <Text className="text-xs text-gray-400" style={{ fontFamily: "Inter_400Regular" }}>{s.lastTime || ""}</Text>
              </View>
            </View>

            <View className="pl-3">
               <ChevronDown style={{ transform: [{ rotate: "-90deg" }] }} size={20} color="#9CA3AF" />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}
