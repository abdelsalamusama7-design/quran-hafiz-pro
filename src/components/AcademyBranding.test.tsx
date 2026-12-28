import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AcademyBranding from './AcademyBranding';
const { language } = vi.hoisted(() => ({ language: { lang: 'ar' } }));
vi.mock('@/contexts/LanguageContext', () => ({ useLanguage: () => language }));
afterEach(cleanup);
describe('academy identity and rights', () => {
  it('shows the approved logo and platform-specific attribution in Arabic', () => {
    language.lang = 'ar';
    render(<AcademyBranding />);
    expect(screen.getByRole('img')).toHaveAttribute('src', '/madina-academy.jpg');
    expect(screen.getByText('InstaTech Labs')).toBeInTheDocument();
    expect(screen.getByText(/حقوق تصميم وتطوير المنصة/)).toBeInTheDocument();
    expect(screen.getByText(/المصادر العلمية تبقى لأصحابها/)).toBeInTheDocument();
  });
  it('supports English without attributing third-party material to the company', () => {
    language.lang = 'en';
    render(<AcademyBranding compact />);
    expect(screen.getByRole('contentinfo')).toHaveAttribute('dir', 'ltr');
    expect(screen.getByText(/design and development rights/)).toBeInTheDocument();
    expect(screen.getByText(/original licenses/)).toBeInTheDocument();
  });
});
