const LoadingDots = () => (
  <div className="inline-flex items-center gap-1" aria-label="Bridge is typing">
    {[0, 1, 2].map((index) => (
      <span
        key={index}
        className="h-2 w-2 rounded-full bg-primary animate-dot-bounce"
        style={{ animationDelay: `${index * 0.18}s` }}
      />
    ))}
  </div>
);

export default LoadingDots;
