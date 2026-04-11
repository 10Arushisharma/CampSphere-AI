import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GraduationCap, Building2, User } from "lucide-react";
import { motion } from "framer-motion";

export default function Onboarding() {
  const navigate = useNavigate();
  const [role, setRole] = useState(localStorage.getItem("campsphere_role") || null);
  const [companyName, setCompanyName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    base44.auth.me().then(user => {
      if (user.onboarded) {
        if (user.role === "admin") navigate("/admin");
        else if (user.role === "recruiter") navigate("/recruiter");
        else navigate("/student");
      }
    }).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    setLoading(true);
    const data = { role, onboarded: true };
    if (role === "recruiter") data.company_name = companyName;
    localStorage.removeItem("campsphere_role");
    await base44.auth.updateMe(data);

    if (role === "student") {
      const user = await base44.auth.me();
      await base44.entities.Student.create({
        user_email: user.email,
        full_name: user.full_name || "Student",
        branch: "Computer Science",
        cgpa: 0,
        skills: [],
        projects: [],
        internships: 0,
      });
      navigate("/student");
    } else if (role === "recruiter") {
      navigate("/recruiter");
    } else {
      navigate("/admin");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="font-heading text-2xl font-bold">Welcome to CampSphere AI</h1>
          <p className="text-muted-foreground mt-2">Choose your role to get started</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { value: "student", icon: GraduationCap, label: "Student", desc: "Find jobs & analyze resume" },
              { value: "recruiter", icon: Building2, label: "Recruiter", desc: "Post jobs & find talent" },
              { value: "admin", icon: User, label: "Admin / TPO", desc: "Manage portal & analytics" },
            ].map((r) => (
              <button
                key={r.value}
                onClick={() => setRole(r.value)}
                className={`p-4 rounded-xl border-2 text-center transition-all ${
                  role === r.value
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40"
                }`}
              >
                <r.icon className={`w-8 h-8 mx-auto mb-2 ${role === r.value ? "text-primary" : "text-muted-foreground"}`} />
                <p className="font-medium text-sm">{r.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{r.desc}</p>
              </button>
            ))}
          </div>

          {role === "recruiter" && (
            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter your company name"
              />
            </div>
          )}

          <Button
            className="w-full"
            disabled={!role || (role === "recruiter" && !companyName) || loading}
            onClick={handleSubmit}
          >
            {loading ? "Setting up..." : "Continue"}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}