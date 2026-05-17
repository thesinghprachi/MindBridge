import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart as RRadarChart,
  ResponsiveContainer,
} from 'recharts';

const RadarChart = ({ dimensions }) => {
  const data = [
    { name: 'Sleep & Recovery', score: dimensions?.sleepRecovery || 0 },
    { name: 'Work Intensity', score: dimensions?.workIntensity || 0 },
    { name: 'Emotional State', score: dimensions?.emotionalState || 0 },
    { name: 'Social Connection', score: dimensions?.socialConnection || 0 },
    { name: 'Motivation & Joy', score: dimensions?.motivationJoy || 0 },
  ];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer>
        <RRadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="name" tick={{ fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 10]} />
          <Radar dataKey="score" stroke="#6C63FF" fill="#6C63FF" fillOpacity={0.3} />
        </RRadarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadarChart;
