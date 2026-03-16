"use client";

interface Plan {
  incident_summary: {
    incident_name: string;
    incident_type: string;
    severity: string;
    primary_hazards: string[];
    affected_counties: string[];
    estimated_population_affected: string;
  };
  affected_areas: { area: string; risk_level: string; primary_concern: string }[];
  evacuation_recommendation: {
    status: string;
    priority_zones: string[];
    key_actions: string[];
  };
  shelter_plan: {
    shelters_needed: number;
    estimated_displaced: string;
    recommended_locations: string[];
    capacity_notes: string;
  };
  transportation_access: {
    road_closures: string[];
    open_routes: string[];
    supply_corridors: string[];
  };
  resource_deployment: {
    personnel: string[];
    equipment: string[];
    supplies: string[];
  };
  timeline_24h: { time: string; action: string; priority: string }[];
  infrastructure_risk: {
    power: string;
    water: string;
    roads: string;
    communications: string;
  };
  assumptions: string[];
  confidence: { overall: string; notes: string };
}

const severityColor: Record<string, string> = {
  Critical: "badge-critical",
  High: "badge-high",
  Medium: "badge-medium",
  Low: "badge-low",
};

const priorityColor: Record<string, string> = {
  Critical: "border-red-500 bg-red-900/20",
  High: "border-orange-500 bg-orange-900/20",
  Medium: "border-yellow-500 bg-yellow-900/20",
};

function CardHeader({ icon, title }: { icon: string; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-lg">{icon}</span>
      <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">{title}</h3>
    </div>
  );
}

function Tag({ text, color = "bg-slate-700 text-slate-300" }: { text: string; color?: string }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium mr-1 mb-1 ${color}`}>
      {text}
    </span>
  );
}

export default function ResponseCards({ plan }: { plan: Plan }) {
  const s = plan.incident_summary;

  return (
    <div className="grid grid-cols-1 gap-4">

      {/* 1. Incident Summary */}
      <div className="card">
        <CardHeader icon="🚨" title="Incident Summary" />
        <div className="flex items-center gap-3 mb-3">
          <span className="text-lg font-bold text-white">{s.incident_name}</span>
          <span className={`badge ${severityColor[s.severity] || "badge-medium"}`}>{s.severity}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-slate-400 mb-1">Primary Hazards</p>
            <div>{s.primary_hazards.map((h) => <Tag key={h} text={h} color="bg-red-900/40 text-red-300" />)}</div>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Affected Counties</p>
            <div>{s.affected_counties.map((c) => <Tag key={c} text={c} />)}</div>
          </div>
          <div className="col-span-2">
            <p className="text-xs text-slate-400">Population Affected</p>
            <p className="text-white font-semibold">{s.estimated_population_affected}</p>
          </div>
        </div>
      </div>

      {/* 2. Affected Areas */}
      <div className="card">
        <CardHeader icon="📍" title="Affected Areas" />
        <div className="space-y-2">
          {plan.affected_areas.map((a, i) => (
            <div key={i} className="flex items-start justify-between gap-2 border-b border-[#1e2d4a] pb-2 last:border-0 last:pb-0">
              <div>
                <p className="text-sm font-medium text-slate-200">{a.area}</p>
                <p className="text-xs text-slate-400">{a.primary_concern}</p>
              </div>
              <span className={`badge shrink-0 ${severityColor[a.risk_level] || "badge-medium"}`}>{a.risk_level}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Evacuation */}
      <div className="card">
        <CardHeader icon="🏃" title="Evacuation Recommendation" />
        <span className={`badge mb-3 ${plan.evacuation_recommendation.status === "Mandatory" ? "badge-mandatory" : plan.evacuation_recommendation.status === "Voluntary" ? "badge-voluntary" : "badge-low"}`}>
          {plan.evacuation_recommendation.status}
        </span>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-slate-400 mb-1">Priority Zones</p>
            <ul className="space-y-1">
              {plan.evacuation_recommendation.priority_zones.map((z, i) => (
                <li key={i} className="text-xs text-slate-300 flex gap-1"><span className="text-orange-400">▶</span>{z}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs text-slate-400 mb-1">Key Actions</p>
            <ul className="space-y-1">
              {plan.evacuation_recommendation.key_actions.map((a, i) => (
                <li key={i} className="text-xs text-slate-300 flex gap-1"><span className="text-orange-400">•</span>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 4. Shelter Plan */}
      <div className="card">
        <CardHeader icon="🏠" title="Shelter Plan" />
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="bg-[#0a0f1e] rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-orange-400">{plan.shelter_plan.shelters_needed}</p>
            <p className="text-xs text-slate-400">Shelters Needed</p>
          </div>
          <div className="bg-[#0a0f1e] rounded-lg p-3 text-center">
            <p className="text-lg font-bold text-white">{plan.shelter_plan.estimated_displaced}</p>
            <p className="text-xs text-slate-400">Estimated Displaced</p>
          </div>
        </div>
        <p className="text-xs text-slate-400 mb-1">Recommended Locations</p>
        <ul className="space-y-1">
          {plan.shelter_plan.recommended_locations.map((loc, i) => (
            <li key={i} className="text-xs text-slate-300">• {loc}</li>
          ))}
        </ul>
        <p className="text-xs text-slate-400 mt-2">{plan.shelter_plan.capacity_notes}</p>
      </div>

      {/* 5. Transportation */}
      <div className="card">
        <CardHeader icon="🚗" title="Transportation Access" />
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div>
            <p className="text-red-400 font-semibold mb-1">Road Closures</p>
            <ul className="space-y-1">
              {plan.transportation_access.road_closures.map((r, i) => (
                <li key={i} className="text-slate-300">• {r}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-green-400 font-semibold mb-1">Open Routes</p>
            <ul className="space-y-1">
              {plan.transportation_access.open_routes.map((r, i) => (
                <li key={i} className="text-slate-300">• {r}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-blue-400 font-semibold mb-1">Supply Corridors</p>
            <ul className="space-y-1">
              {plan.transportation_access.supply_corridors.map((r, i) => (
                <li key={i} className="text-slate-300">• {r}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 6. Resource Deployment */}
      <div className="card">
        <CardHeader icon="🚁" title="Resource Deployment" />
        <div className="grid grid-cols-3 gap-3 text-xs">
          {[
            { label: "Personnel", items: plan.resource_deployment.personnel, color: "text-orange-400" },
            { label: "Equipment", items: plan.resource_deployment.equipment, color: "text-blue-400" },
            { label: "Supplies", items: plan.resource_deployment.supplies, color: "text-green-400" },
          ].map(({ label, items, color }) => (
            <div key={label}>
              <p className={`${color} font-semibold mb-1`}>{label}</p>
              <ul className="space-y-1">
                {items.map((item, i) => <li key={i} className="text-slate-300">• {item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* 7. 24-Hour Timeline */}
      <div className="card">
        <CardHeader icon="⏱️" title="24-Hour Action Timeline" />
        <div className="space-y-2">
          {plan.timeline_24h.map((item, i) => (
            <div key={i} className={`border-l-2 pl-3 py-1 rounded-r-lg text-xs ${priorityColor[item.priority] || "border-slate-500 bg-slate-900/20"}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200">{item.time}</span>
                <span className={`badge text-xs ${severityColor[item.priority] || "badge-medium"}`}>{item.priority}</span>
              </div>
              <p className="text-slate-300 mt-0.5">{item.action}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 8. Infrastructure Risk */}
      <div className="card">
        <CardHeader icon="⚡" title="Infrastructure Risk" />
        <div className="grid grid-cols-2 gap-3 text-xs">
          {[
            { label: "Power", value: plan.infrastructure_risk.power, icon: "⚡" },
            { label: "Water", value: plan.infrastructure_risk.water, icon: "💧" },
            { label: "Roads", value: plan.infrastructure_risk.roads, icon: "🛣️" },
            { label: "Communications", value: plan.infrastructure_risk.communications, icon: "📡" },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-[#0a0f1e] rounded-lg p-2">
              <p className="text-slate-400 mb-1">{icon} {label}</p>
              <p className="text-slate-200">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 9. Assumptions & Confidence */}
      <div className="card">
        <CardHeader icon="💡" title="Assumptions & Confidence" />
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs text-slate-400">Confidence:</span>
          <span className={`badge ${severityColor[plan.confidence.overall] || "badge-medium"}`}>{plan.confidence.overall}</span>
          <span className="text-xs text-slate-400">{plan.confidence.notes}</span>
        </div>
        <ul className="space-y-1">
          {plan.assumptions.map((a, i) => (
            <li key={i} className="text-xs text-slate-400 flex gap-1"><span className="text-yellow-400 shrink-0">→</span>{a}</li>
          ))}
        </ul>
      </div>

    </div>
  );
}
