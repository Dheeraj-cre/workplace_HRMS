const StatCard = ({ title, value, description, icon: Icon, color }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="mt-3 text-3xl font-bold text-slate-800">{value}</h2>
          <p className="mt-2 text-xs text-slate-500">{description}</p>
        </div>

        <div className={`rounded-xl p-4 ${color}`}>
          <Icon size={25} />
        </div>
      </div>
    </div>
  )
}

export default StatCard
