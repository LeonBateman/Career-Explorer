import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Header from "./components/Header";
import CareerExplorer from "./modules/CareerExplorer";
import SalarySimulator from "./modules/SalarySimulator";

export default function App() {
  const [activeModule, setActiveModule] = useState("explorer");
  const [simulatorCareer, setSimulatorCareer] = useState(null);

  const handleSimulate = (career) => {
    setSimulatorCareer(career);
    setActiveModule("simulator");
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      {/* Background grid */}
      <div
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(99,102,241,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.08) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Glow orbs */}
      <div className="fixed top-0 left-1/4 w-96 h-96 rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-600/8 blur-[120px] pointer-events-none" />

      <div className="relative z-10">
        <Header activeModule={activeModule} setActiveModule={setActiveModule} />

        <AnimatePresence mode="wait">
          {activeModule === "explorer" ? (
            <motion.div
              key="explorer"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.25 }}
            >
              <CareerExplorer onSimulate={handleSimulate} />
            </motion.div>
          ) : (
            <motion.div
              key="simulator"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
            >
              <SalarySimulator initialCareer={simulatorCareer} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
