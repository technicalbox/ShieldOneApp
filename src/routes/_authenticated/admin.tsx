import React, { Suspense } from "react";
import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ShieldAlert, CheckCircle, XCircle } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { Reveal } from "@/components/primitives/reveal";
import { Eyebrow } from "@/components/primitives/surfaces";
const ThreatGraph = React.lazy(() => import("@/components/graph/threat-graph").then(m => ({ default: m.ThreatGraph })));
import { useGraphData } from "@/lib/intelligence/queries";
import { collection, query, where, orderBy, getDocs, doc, updateDoc } from "firebase/firestore";
import { db, auth } from "@/lib/firebase/client";
import { AdminFeedDashboard } from "@/components/intelligence/AdminFeedDashboard";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin — ShieldOne" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const { profile } = useAuth();
  
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [loadingAdmin, setLoadingAdmin] = React.useState(true);
  
  React.useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      user.getIdTokenResult()
        .then((idTokenResult) => {
          setIsAdmin(!!idTokenResult.claims.admin);
          setLoadingAdmin(false);
        })
        .catch(() => setLoadingAdmin(false));
    } else {
      setLoadingAdmin(false);
    }
  }, []);

  const { data: graphData, isLoading: graphLoading } = useGraphData();

  // Simple query for pending community reports
  const { data: pendingReports, refetch } = useQuery({
    queryKey: ["admin", "pending_reports"],
    queryFn: async () => {
      const reportsRef = collection(db, "reports");
      const q = query(reportsRef, where("status", "==", "pending"), orderBy("created_at", "desc"));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
  });

  const handleStatusUpdate = async (id: string, status: string) => {
    const reportRef = doc(db, "reports", id);
    await updateDoc(reportRef, { status });
    refetch();
  };

  if (loadingAdmin) {
    return (
      <main className="grain relative min-h-[100svh] bg-deep p-8 flex items-center justify-center">
        <p className="text-muted-foreground">Checking authorization...</p>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="grain relative min-h-[100svh] bg-deep p-8">
        <p className="text-danger">Unauthorized.</p>
      </main>
    );
  }

  return (
    <main className="grain relative min-h-[100svh] bg-deep">
      <div className="relative z-10 mx-auto w-full max-w-[86rem] px-6 py-12 md:px-10 md:py-16">
        <Reveal>
          <Eyebrow className="mb-4">Admin Dashboard</Eyebrow>
          <h1 className="text-3xl font-display font-medium text-foreground tracking-tight">System Management</h1>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Content Area - Graph */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <section className="glass p-6 rounded-2xl h-[500px] flex flex-col">
              <h2 className="text-lg font-medium text-foreground mb-4">Intelligence Graph</h2>
              <div className="flex-grow w-full rounded-xl overflow-hidden border border-hairline bg-black">
                {graphLoading ? (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    Loading graph data...
                  </div>
                ) : graphData ? (
                  <Suspense fallback={<div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading graph...</div>}>
                    <ThreatGraph data={graphData} className="w-full h-full" />
                  </Suspense>
                ) : null}
              </div>
            </section>
          </div>

          {/* Sidebar - Moderation */}
          <div className="flex flex-col gap-6">
            <section className="glass p-6 rounded-2xl">
              <div className="flex items-center gap-2 mb-4">
                <ShieldAlert className="size-5 text-signal" />
                <h2 className="text-lg font-medium text-foreground">Community Moderation</h2>
              </div>
              
              <div className="flex flex-col gap-3">
                {pendingReports && pendingReports.length > 0 ? (
                  pendingReports.map(report => (
                    <div key={report.id} className="p-3 bg-surface/40 rounded-xl border border-hairline">
                      <div className="flex justify-between items-start">
                        <p className="text-sm font-medium text-foreground truncate max-w-[150px]">{report.title}</p>
                        <span className="text-[10px] uppercase font-mono tracking-wider text-muted-foreground bg-surface px-2 py-0.5 rounded">
                          {report.scam_type}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                        {report.description}
                      </p>
                      
                      <div className="mt-3 flex gap-2">
                        <button 
                          onClick={() => handleStatusUpdate(report.id, "verified")}
                          className="flex-1 bg-safe/10 text-safe text-xs font-medium py-1.5 rounded-lg border border-safe/20 hover:bg-safe/20 transition-colors flex items-center justify-center gap-1"
                        >
                          <CheckCircle className="size-3" /> Approve
                        </button>
                        <button 
                          onClick={() => handleStatusUpdate(report.id, "rejected")}
                          className="flex-1 bg-danger/10 text-danger text-xs font-medium py-1.5 rounded-lg border border-danger/20 hover:bg-danger/20 transition-colors flex items-center justify-center gap-1"
                        >
                          <XCircle className="size-3" /> Reject
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No pending reports.</p>
                )}
              </div>
            </section>
            
            <section className="glass p-6 rounded-2xl">
              <h2 className="text-lg font-medium text-foreground mb-2">Flag Overrides</h2>
              <p className="text-xs text-muted-foreground mb-4">Manage manual overrides for domains and IPs.</p>
              
              {/* Placeholder for Flag Overrides UI */}
              <div className="bg-surface/40 p-4 rounded-xl border border-hairline flex flex-col gap-2">
                <p className="text-xs text-foreground/80 font-mono flex justify-between">
                  <span>example-scam.com</span>
                  <span className="text-danger">MALICIOUS</span>
                </p>
                <p className="text-xs text-foreground/80 font-mono flex justify-between">
                  <span>good-site.org</span>
                  <span className="text-safe">SAFE</span>
                </p>
              </div>
            </section>
          </div>
          
        </div>

        {/* Threat Feed Manager & Intelligence Pipeline */}
        <div className="mt-12">
          <AdminFeedDashboard />
        </div>
      </div>
    </main>
  );
}
