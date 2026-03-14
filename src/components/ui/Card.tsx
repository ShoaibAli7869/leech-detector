interface CardProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export default function Card({ children, className = "", id }: CardProps) {
  return (
    <div
      id={id}
      className={`glass-card rounded-2xl p-6 md:p-8 ${className}`}
    >
      {children}
    </div>
  );
}
