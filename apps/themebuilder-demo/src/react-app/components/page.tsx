import { Link } from '@tanstack/react-router';
import { ReactNode, FC } from 'react';

type PageProps = {
  title: string;
  children: ReactNode;
};

export const Page: FC<PageProps> = ({ children, title }) => {
  return (
    <div className="flex flex-col min-h-screen w-full">
      <header className="flex flex-col items-center gap-1">
        <Link to="/" aria-label="Home">
          <img
            src="/ProgressxBitovi-1.png"
            alt="Kendo React"
            className="h-24 w-auto"
          />
        </Link>
        <h1 className="leading text-2xl font-bold text-gray-800">{title}</h1>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="w-full px-4 py-16 bg-slate-200">
        <nav className="flex gap-8 items-center justify-center">
          <Link to="/">Home</Link>
          <a href="https://www.telerik.com/themebuilder">Themebuilder</a>
          <a href="https://www.telerik.com/kendo-ui">KendoUI</a>
          <a href="https://www.bitovi.com/digital-consulting-services?utm_source=KendoWebinar20250326">
            Bitovi Services
          </a>
          <a href="https://www.bitovi.com/digital-consulting-services">
            GitHub Repo for this site
          </a>
        </nav>
      </footer>
    </div>
  );
};
