import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Activity, 
  Users, 
  AlertTriangle, 
  TrendingUp, 
  Server,
  Eye,
  Bug,
  MessageSquare,
  Lock
} from "lucide-react";
import { CyberButton } from "@/components/ui/cyber-button";
import { Progress } from "@/components/ui/progress";

export const Dashboard = () => {
  const [systemHealth] = useState(98);
  const [activeUsers] = useState(1247);
  const [vulnerabilities] = useState(12);

  const [events, setEvents] = useState<{ _id: string; name: string; timestamp: string }[]>([]);
  const [newEventName, setNewEventName] = useState("");

  const threatsContainerRef = useRef<HTMLDivElement | null>(null);

  // Fetch events from backend
  const fetchEvents = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/events");
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      console.error("Failed to fetch events", err);
    }
  };

  // Auto-refresh events every 5 seconds
  useEffect(() => {
    fetchEvents(); // initial load
    const interval = setInterval(fetchEvents, 5000);
    return () => clearInterval(interval); // cleanup
  }, []);

  // Auto-scroll Recent Threats
  useEffect(() => {
    if (threatsContainerRef.current) {
      threatsContainerRef.current.scrollTop = threatsContainerRef.current.scrollHeight;
    }
  }, [events]);

  // Add new event
  const addEvent = async () => {
    if (!newEventName) return;
    try {
      const res = await fetch("http://localhost:4000/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newEventName }),
      });
      await res.json();
      setNewEventName("");
      fetchEvents();
    } catch (err) {
      console.error("Failed to add event", err);
    }
  };

  // Trigger Live Scan
  const triggerLiveScan = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/scan", { method: "POST" });
      const data = await res.json();
      alert(`Live Scan Completed: ${data.status}`);
      fetchEvents(); // update events after scan
    } catch (err) {
      console.error("Failed to trigger live scan", err);
    }
  };

  // Generate Report
  const generateReport = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/report", { method: "POST" });
      const data = await res.json();
      alert(`Report Generated: ${data.file}`);
    } catch (err) {
      console.error("Failed to generate report", err);
    }
  };

  // Quick Access Buttons
  const handleQuickAccess = async (endpoint: string) => {
    try {
      const res = await fetch(`http://localhost:4000/api/${endpoint}`, { method: "POST" });
      const data = await res.json();
      alert(`${endpoint} action triggered: ${data.status}`);
    } catch (err) {
      console.error(`Failed to trigger ${endpoint}`, err);
    }
  };

  // Map backend events to Recent Threats
  const recentThreats = events.map((event) => ({
    id: event._id,
    type: event.name,
    severity: "Medium",
    target: "Web Server",
    time: new Date(event.timestamp).toLocaleTimeString(),
  }));

  // Generate AI recommendations dynamically
  const aiRecommendations = events.map((event) => {
    return `Investigate "${event.name}" event detected at ${new Date(event.timestamp).toLocaleTimeString()}`;
  });

  const activeThreats = events.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-cyber-purple bg-clip-text text-transparent matrix-text">
            Security Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Real-time threat monitoring and system analytics</p>
        </div>
        <div className="flex space-x-3">
          <CyberButton variant="cyber" size="sm" onClick={triggerLiveScan}>
            <Activity className="w-4 h-4 mr-2" />
            Live Scan
          </CyberButton>
          <CyberButton variant="neon" size="sm" onClick={generateReport}>
            <Shield className="w-4 h-4 mr-2" />
            Generate Report
          </CyberButton>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="cyber-border bg-card/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Threats</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive matrix-text">{activeThreats}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline w-3 h-3 mr-1" />
              {activeThreats > 0 ? `+${activeThreats} from last hour` : "No new threats"}
            </p>
          </CardContent>
        </Card>

        <Card className="cyber-border bg-card/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">System Health</CardTitle>
            <Activity className="h-4 w-4 text-success animate-pulse-glow" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success matrix-text">{systemHealth}%</div>
            <Progress value={systemHealth} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="cyber-border bg-card/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Users</CardTitle>
            <Users className="h-4 w-4 text-primary animate-pulse-glow" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary matrix-text">{activeUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Across 12 systems
            </p>
          </CardContent>
        </Card>

        <Card className="cyber-border bg-card/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Vulnerabilities</CardTitle>
            <Bug className="h-4 w-4 text-warning animate-pulse-glow" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning matrix-text">{vulnerabilities}</div>
            <p className="text-xs text-muted-foreground">
              3 critical, 9 medium
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Input to add new event */}
      <div className="flex space-x-2">
        <input
          type="text"
          className="border px-2 py-1 rounded"
          value={newEventName}
          onChange={(e) => setNewEventName(e.target.value)}
          placeholder="Add new event"
        />
        <button
          className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
          onClick={addEvent}
        >
          Add Event
        </button>
      </div>

      {/* Recent Threats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="cyber-border bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-primary">
              <AlertTriangle className="w-5 h-5" />
              <span>Recent Threats</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              ref={threatsContainerRef}
              className="space-y-4 max-h-96 overflow-y-auto"
            >
              {recentThreats.map((threat) => (
                <div key={threat.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-primary/20">
                  <div className="flex items-center space-x-3">
                    <Badge
                      variant={threat.severity === "High" ? "destructive" : threat.severity === "Medium" ? "secondary" : "outline"}
                      className="text-xs"
                    >
                      {threat.severity}
                    </Badge>
                    <div>
                      <p className="text-sm font-medium">{threat.type}</p>
                      <p className="text-xs text-muted-foreground">{threat.target}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{threat.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Dynamic AI Recommendations */}
        <Card className="cyber-border bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-accent">
              <MessageSquare className="w-5 h-5" />
              <span>AI Security Recommendations</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {aiRecommendations.map((recommendation, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-accent/10 border border-accent/20">
                  <div className="w-2 h-2 bg-accent rounded-full mt-2 animate-pulse-glow" />
                  <p className="text-sm flex-1">{recommendation}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Modules */}
      <Card className="cyber-border bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-primary">Quick Access</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <CyberButton variant="hologram" className="h-20 flex-col space-y-2" onClick={() => handleQuickAccess("server")}>
              <Server className="w-6 h-6" />
              <span className="text-xs">Server Center</span>
            </CyberButton>
            <CyberButton variant="hologram" className="h-20 flex-col space-y-2" onClick={() => handleQuickAccess("surveillance")}>
              <Eye className="w-6 h-6" />
              <span className="text-xs">Surveillance</span>
            </CyberButton>
            <CyberButton variant="hologram" className="h-20 flex-col space-y-2" onClick={() => handleQuickAccess("pentest")}>
              <Bug className="w-6 h-6" />
              <span className="text-xs">Pen Testing</span>
            </CyberButton>
            <CyberButton variant="hologram" className="h-20 flex-col space-y-2" onClick={() => handleQuickAccess("digital-gates")}>
              <Lock className="w-6 h-6" />
              <span className="text-xs">Digital Gates</span>
            </CyberButton>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
