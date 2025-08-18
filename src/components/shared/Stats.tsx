const stats = [
    { label: 'Uploaded Docs', value: 1200, icon: '📁', color: 'bg-blue-100 text-blue-700' },
    { label: 'Indexed', value: 960, icon: '🔖', color: 'bg-purple-100 text-purple-700' },
    { label: 'In QA', value: 80, icon: '✅', color: 'bg-yellow-100 text-yellow-700' },
    { label: 'Exported to Share', value: 650, icon: '📤', color: 'bg-green-100 text-green-700' },
    { label: 'Share Points', value: 7850, icon: '⭐', color: 'bg-indigo-100 text-indigo-700' },
  ];
  
  const Stats = () => {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        {stats.map((stat, index) => (
          <div key={index} className={`p-4 rounded-xl shadow ${stat.color}`}>
            <div className="text-2xl">{stat.icon}</div>
            <div className="text-sm">{stat.label}</div>
            <div className="text-xl font-semibold">{stat.value}</div>
          </div>
        ))}
      </div>
    );
  };
  
  export default Stats;
  