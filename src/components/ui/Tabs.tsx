import React, { useState, createContext, useContext } from 'react';
import { cn } from '../../utils';

export interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
  disabled?: boolean;
  icon?: React.ReactNode;
  badge?: string | number;
}

export interface TabsProps {
  items: TabItem[];
  defaultActiveTab?: string;
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
  tabListClassName?: string;
  tabContentClassName?: string;
}

interface TabsContextType {
  activeTab: string;
  setActiveTab: (tabId: string) => void;
  variant: 'default' | 'pills' | 'underline';
  size: 'sm' | 'md' | 'lg';
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

const useTabs = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('useTabs must be used within a Tabs component');
  }
  return context;
};

const Tabs: React.FC<TabsProps> = ({
  items,
  defaultActiveTab,
  activeTab: controlledActiveTab,
  onTabChange,
  variant = 'default',
  size = 'md',
  fullWidth = false,
  className,
  tabListClassName,
  tabContentClassName,
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState(
    defaultActiveTab || items[0]?.id || ''
  );

  const activeTab = controlledActiveTab ?? internalActiveTab;
  const isControlled = controlledActiveTab !== undefined;

  const handleTabChange = (tabId: string) => {
    if (!isControlled) {
      setInternalActiveTab(tabId);
    }
    onTabChange?.(tabId);
  };

  const activeTabContent = items.find(item => item.id === activeTab)?.content;

  return (
    <TabsContext.Provider
      value={{
        activeTab,
        setActiveTab: handleTabChange,
        variant,
        size,
      }}
    >
      <div className={cn('w-full', className)}>
        <TabList
          items={items}
          fullWidth={fullWidth}
          className={tabListClassName}
        />
        <TabContent className={tabContentClassName}>
          {activeTabContent}
        </TabContent>
      </div>
    </TabsContext.Provider>
  );
};

interface TabListProps {
  items: TabItem[];
  fullWidth?: boolean;
  className?: string;
}

const TabList: React.FC<TabListProps> = ({
  items,
  fullWidth = false,
  className,
}) => {
  const { variant } = useTabs();

  const baseClasses = [
    'flex',
    fullWidth ? 'w-full' : 'w-auto',
  ];

  const variantClasses = {
    default: [
      'border-b',
      'border-gray-200',
      'space-x-8',
    ],
    pills: [
      'bg-gray-100',
      'p-1',
      'rounded-lg',
      'space-x-1',
    ],
    underline: [
      'space-x-8',
    ],
  };

  return (
    <div
      className={cn(
        ...baseClasses,
        ...variantClasses[variant],
        className
      )}
      role="tablist"
    >
      {items.map((item) => (
        <Tab key={item.id} item={item} fullWidth={fullWidth} />
      ))}
    </div>
  );
};

interface TabProps {
  item: TabItem;
  fullWidth?: boolean;
}

const Tab: React.FC<TabProps> = ({ item, fullWidth = false }) => {
  const { activeTab, setActiveTab, variant, size } = useTabs();
  const isActive = activeTab === item.id;

  const handleClick = () => {
    if (!item.disabled) {
      setActiveTab(item.id);
    }
  };

  const baseClasses = [
    'inline-flex',
    'items-center',
    'gap-2',
    'font-medium',
    'transition-all',
    'duration-200',
    'focus:outline-none',
    'focus:ring-2',
    'focus:ring-offset-2',
    'focus:ring-primary-500',
    fullWidth ? 'flex-1 justify-center' : '',
  ];

  const sizeClasses = {
    sm: ['px-3', 'py-1.5', 'text-sm'],
    md: ['px-4', 'py-2', 'text-sm'],
    lg: ['px-6', 'py-3', 'text-base'],
  };

  const variantClasses = {
    default: {
      base: [
        'border-b-2',
        'pb-2',
        '-mb-px',
      ],
      active: [
        'border-primary-500',
        'text-primary-600',
      ],
      inactive: [
        'border-transparent',
        'text-gray-500',
        'hover:text-gray-700',
        'hover:border-gray-300',
      ],
    },
    pills: {
      base: [
        'rounded-md',
      ],
      active: [
        'bg-white',
        'text-gray-900',
        'shadow-sm',
      ],
      inactive: [
        'text-gray-600',
        'hover:text-gray-900',
        'hover:bg-white',
        'hover:bg-opacity-50',
      ],
    },
    underline: {
      base: [
        'border-b-2',
        'pb-2',
      ],
      active: [
        'border-primary-500',
        'text-primary-600',
      ],
      inactive: [
        'border-transparent',
        'text-gray-500',
        'hover:text-gray-700',
        'hover:border-gray-300',
      ],
    },
  };

  const disabledClasses = item.disabled
    ? ['opacity-50', 'cursor-not-allowed', 'pointer-events-none']
    : ['cursor-pointer'];

  const stateClasses = isActive
    ? variantClasses[variant].active
    : variantClasses[variant].inactive;

  return (
    <button
      onClick={handleClick}
      className={cn(
        ...baseClasses,
        ...sizeClasses[size],
        ...variantClasses[variant].base,
        ...stateClasses,
        ...disabledClasses
      )}
      role="tab"
      aria-selected={isActive}
      aria-controls={`tabpanel-${item.id}`}
      id={`tab-${item.id}`}
      disabled={item.disabled}
    >
      {item.icon && (
        <span className="flex-shrink-0">
          {item.icon}
        </span>
      )}
      <span>{item.label}</span>
      {item.badge && (
        <span className={cn(
          'inline-flex items-center justify-center',
          'px-2 py-0.5 text-xs font-medium rounded-full',
          isActive
            ? 'bg-primary-100 text-primary-800'
            : 'bg-gray-100 text-gray-800'
        )}>
          {item.badge}
        </span>
      )}
    </button>
  );
};

interface TabContentProps {
  children: React.ReactNode;
  className?: string;
}

const TabContent: React.FC<TabContentProps> = ({
  children,
  className,
}) => {
  const { activeTab } = useTabs();

  return (
    <div
      className={cn('mt-4', className)}
      role="tabpanel"
      id={`tabpanel-${activeTab}`}
      aria-labelledby={`tab-${activeTab}`}
    >
      {children}
    </div>
  );
};

Tabs.displayName = 'Tabs';
TabList.displayName = 'TabList';
Tab.displayName = 'Tab';
TabContent.displayName = 'TabContent';

export default Tabs;
export { TabList, Tab, TabContent };