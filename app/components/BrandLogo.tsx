import logoBrand from "~/assets/logo-olivia-brand.png";
import logoCream from "~/assets/logo-olivia.png";

type Props = {
  href?: string;
  className?: string;
  size?: "default" | "lg";
};

export function BrandLogo({ href, className = "", size = "default" }: Props) {
  const imgClass = `logo-img${size === "lg" ? " lg" : ""}${className ? ` ${className}` : ""}`;

  const img = (
    <picture>
      <source srcSet={logoCream} media="(prefers-color-scheme: dark)" />
      <img
        className={imgClass}
        src={logoBrand}
        alt="OLIVIA"
        width={1024}
        height={405}
      />
    </picture>
  );

  if (href) {
    return (
      <a className="logo" href={href} aria-label="OLIVIA">
        {img}
      </a>
    );
  }

  return img;
}
