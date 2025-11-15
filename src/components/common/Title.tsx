interface Props{
    title: string;
    subtitle: string;
}

export const Title = ({title,subtitle}:Props) => {
  return (
    <div>
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
        {title}
      </h2>
      <p className="text-sm sm:text-base text-muted-foreground">
        {subtitle}
      </p>
    </div>
  );
};
