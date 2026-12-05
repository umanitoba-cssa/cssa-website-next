'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { MarkdownGroup } from '@/lib/mdx';
import { ChevronDown } from 'lucide-react';

interface MarkdownSidebarProps {
    markdown: MarkdownGroup;
    rootPath: string;
    className?: string;
}

// Outside the component so it survives the sidebar remounting on the new page
let isContentScrollPending = false;

const MarkdownSidebar: React.FC<MarkdownSidebarProps> = ({ markdown, rootPath, className }) => {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();
    const desktopNavRef = useRef<HTMLElement>(null);

    const basePath = `${rootPath}/${markdown.slug}`;
    const isRootPath = pathname === basePath;

    // derive active section from pathname (no React state needed)
    const pathParts = pathname.split('/');
    let activeSection = '';

    if (pathParts.length === 5 && pathParts[1] === 'resources' && pathParts[3] === markdown.slug) {
        activeSection = pathParts[4];
    }

    const closeMobileMenu = () => setIsOpen(false);

    const scrollToContent = () => {
        const container = desktopNavRef.current?.closest<HTMLElement>('.container');
        if (!container) return;

        // Leaves room to scroll past the header when the section is short or still loading
        container.style.minHeight = '100vh';

        // The mobile navbar is fixed and would otherwise cover the top of the content
        const navbar = document.querySelector('.mobile-only.fixed');
        const navbarHeight = navbar?.getBoundingClientRect().height ?? 0;

        window.scrollTo({
            top: container.getBoundingClientRect().top + window.scrollY - navbarHeight,
            behavior: 'smooth',
        });
    };

    const handleNavigate = (href: string) => {
        if (href === pathname) {
            scrollToContent();
        } else {
            isContentScrollPending = true;
        }
    };

    useEffect(() => {
        if (!isContentScrollPending) return;
        isContentScrollPending = false;
        scrollToContent();
    }, [pathname]);

    return (
        <>
            {/* Mobile version */}
            <div className="block lg:hidden mb-6">
                <button
                    onClick={() => setIsOpen((v) => !v)}
                    className="flex items-center justify-between w-full px-4 py-3 bg-muted rounded-md"
                    aria-expanded={isOpen}>
                    <span className="font-medium">Markdown Navigation</span>
                    <ChevronDown
                        className={cn('h-5 w-5 transition-transform', isOpen && 'rotate-180')}
                    />
                </button>

                {isOpen && (
                    <nav className="mt-2 border rounded-md p-4 bg-background">
                        <ul className="space-y-3">
                            <li>
                                <Link
                                    href={basePath}
                                    scroll={false}
                                    onNavigate={() => handleNavigate(basePath)}
                                    onClick={closeMobileMenu}
                                    className={cn(
                                        'block py-1 hover:text-primary transition-colors',
                                        isRootPath && activeSection === ''
                                            ? 'text-primary font-medium'
                                            : 'text-muted-foreground',
                                    )}>
                                    Overview
                                </Link>
                            </li>

                            {markdown.sections.map((section) => (
                                <li key={section.slug}>
                                    <Link
                                        href={`${basePath}/${section.slug}`}
                                        scroll={false}
                                        onNavigate={() =>
                                            handleNavigate(`${basePath}/${section.slug}`)
                                        }
                                        onClick={closeMobileMenu}
                                        className={cn(
                                            'block py-1 hover:text-primary transition-colors',
                                            activeSection === section.slug
                                                ? 'text-primary font-medium'
                                                : 'text-muted-foreground',
                                        )}>
                                        {section.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
            </div>

            {/* Desktop version */}
            <nav
                ref={desktopNavRef}
                className={cn('hidden lg:block sticky top-6', className)}>
                <h3 className="font-semibold text-lg mb-3">{markdown.title}</h3>

                <ul className="space-y-3">
                    <li>
                        <Link
                            href={basePath}
                            scroll={false}
                            onNavigate={() => handleNavigate(basePath)}
                            className={cn(
                                'block py-1 hover:text-primary transition-colors',
                                isRootPath && activeSection === ''
                                    ? 'text-primary font-medium'
                                    : 'text-muted-foreground',
                            )}>
                            Overview
                        </Link>
                    </li>

                    {markdown.sections.map((section) => (
                        <li key={section.slug}>
                            <Link
                                href={`${basePath}/${section.slug}`}
                                scroll={false}
                                onNavigate={() => handleNavigate(`${basePath}/${section.slug}`)}
                                className={cn(
                                    'block py-1 hover:text-primary transition-colors',
                                    activeSection === section.slug
                                        ? 'text-primary font-medium'
                                        : 'text-muted-foreground',
                                )}>
                                {section.title}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </>
    );
};

export default MarkdownSidebar;
