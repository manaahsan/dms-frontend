const stats = [
  {
    label: "Uploaded Docs",
    value: 1200,
    icon: "📁",
    color: "bg-blue-100 text-blue-700",
  },
  {
    label: "Indexed",
    value: 960,
    icon: "🔖",
    color: "bg-purple-100 text-purple-700",
  },
  {
    label: "In QA",
    value: 80,
    icon: "✅",
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    label: "Exported",
    value: 650,
    icon: "📤",
    color: "bg-green-100 text-green-700",
  },
  {
    label: "Failed to Export",
    value: 7850,
    icon: "⭐",
    color: "bg-red-100 text-red-700",
  },
  {
    label: "Total Pages",
    value: 10740,
    icon: "📊",
    color: "bg-indigo-100 text-indigo-700",
  },
];

type Props = {
  stats: {
    label: string;
    value: number;
    icon: string;
    color: string;
  }[];
};

const Stats = ({ stats }: Props) => {
  return (

    <>
      {stats.map((stat, index) => (
        <div key={index} className={`p-4 rounded-xl shadow ${stat.color}`}>
          <div className="text-2xl">{stat.icon}</div>
          <div className="text-sm">{stat.label}</div>
          <div className="text-xl font-semibold">{stat.value}</div>
        </div>
      ))}
    </>
  );
};

export default Stats;
