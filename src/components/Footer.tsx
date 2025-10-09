import { BookOpen, Mail, Github, Twitter } from "lucide-react";
import content from "@/data/content.json";

const iconMap = {
  Mail,
  Twitter,
  Github,
};

const Footer = () => {
  const { footer } = content;
  return (
    <footer className="border-t border-border bg-card/50 backdrop-blur">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-primary" />
              <span className="font-bold text-lg">{footer.brand.name}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {footer.brand.description}
            </p>
          </div>

          {/* Links Sections */}
          {footer.sections.map((section, index) => (
            <div key={index} className="space-y-4">
              <h3 className="font-semibold">{section.title}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <a href={link.href} className="hover:text-primary transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Social */}
          <div className="space-y-4">
            <h3 className="font-semibold">{footer.social.title}</h3>
            <div className="flex gap-4">
              {footer.social.platforms.map((platform, index) => {
                const IconComponent = iconMap[platform.icon as keyof typeof iconMap];
                return (
                  <a
                    key={index}
                    href={platform.href}
                    className="w-10 h-10 rounded-full bg-muted hover:bg-primary hover:text-primary-foreground transition-all flex items-center justify-center"
                    aria-label={platform.name}
                  >
                    <IconComponent className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>{footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
