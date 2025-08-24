import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
const data = [
  {
    name: "HR",
    documents: 320,
    pages: 4500,
    exported: 280,
    failed: 40,
  },
  {
    name: "Finance",
    documents: 210,
    pages: 3700,
    exported: 190,
    failed: 20,
  },
  {
    name: "IT",
    documents: 500,
    pages: 8200,
    exported: 470,
    failed: 30,
  },
  {
    name: "Operations",
    documents: 410,
    pages: 6100,
    exported: 380,
    failed: 30,
  },
  {
    name: "Sales",
    documents: 260,
    pages: 4900,
    exported: 230,
    failed: 30,
  },
];

export const CustomLineChart = () => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart
        width={600}
        height={300}
        data={data}
        margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
      >
        {/* <CartesianGrid stroke="#aaa" strokeDasharray="5 5" /> */}
        <Line
          type="monotone"
          dataKey="uv"
          stroke="purple"
          strokeWidth={2}
          name="My data series name"
        />
        <Line
          type="monotone"
          dataKey="documents"
          stroke="#8884d8"
          strokeWidth={2}
          name="Documents"
        />
        <Line
          type="monotone"
          dataKey="pages"
          stroke="#82ca9d"
          strokeWidth={2}
          name="Pages"
        />
        <Line
          type="monotone"
          dataKey="exported"
          stroke="#0088FE"
          strokeWidth={2}
          name="Exported"
        />
        <Line
          type="monotone"
          dataKey="failed"
          stroke="#FF8042"
          strokeWidth={2}
          name="Failed"
        />
        <Tooltip />
        <XAxis dataKey="name" />
        <YAxis
          width="auto"
          label={{ value: "UV", position: "insideLeft", angle: -90 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
