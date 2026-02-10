
import React from 'react';
import { Page } from '../types.ts';

interface NavbarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
  onAdminCheck: () => void;
}

export default function Navbar({ activePage, onNavigate, onAdminCheck }: NavbarProps) {
  const navItems = [
    { label: 'ยื่นใบลา', page: Page.LeavePage },
    { label: 'สถานะการลา', page: Page.StatusPage },
    { label: 'หลักเกณฑ์การลา', page: Page.RulesPage },
  ];

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => onNavigate(Page.LeavePage)}
          >
            <div className="w-8 h-8 bg-[#f2bc18] rounded-lg flex items-center justify-center font-bold text-white shadow-sm">L</div>
            <span className="font-bold text-gray-800 text-lg hidden sm:inline">LeaveSystem</span>
          </div>

          <div className="flex items-center gap-1 sm:gap-4">
            {navItems.map((item) => (
              <button
                key={item.page}
                onClick={() => onNavigate(item.page)}
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all ${
                  activePage === item.page 
                    ? 'bg-yellow-100 text-yellow-700' 
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="w-px h-6 bg-gray-200 mx-1 hidden sm:block"></div>
            <button
              onClick={onAdminCheck}
              className={`px-3 py-2 rounded-lg text-sm font-bold border transition-all ${
                activePage === Page.ApprovalPage
                ? 'bg-gray-800 text-white border-gray-800 shadow-md'
                : 'border-gray-300 text-gray-600 hover:border-gray-800 hover:text-gray-800'
              }`}
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
