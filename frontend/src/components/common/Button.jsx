function Button({
  children,
  variant = "primary",
  href,
  type = "button",
  onClick,
}) {
  const className = `button button--${variant}`;

  if (href) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={className} onClick={onClick}>
      {children}
    </button>
  );
}

export default Button;