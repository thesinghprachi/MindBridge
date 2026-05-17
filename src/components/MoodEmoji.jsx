const MoodEmoji = ({ score }) => {
  if (score <= 2) return '😢';
  if (score <= 4) return '😟';
  if (score <= 6) return '😐';
  if (score <= 8) return '🙂';
  return '😄';
};

export default MoodEmoji;
