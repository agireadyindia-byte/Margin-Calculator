import React, { useState, useMemo, useEffect, useRef } from 'react';

// --- Helper Types ---
type InputValue = string | number;

// --- Helper Components ---

interface CalculatorInputProps {
  label: string;
  value: InputValue;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  symbol: 'USD' | 'INR' | 'Hours';
  placeholder: string;
  error?: string;
}

const CalculatorInput: React.FC<CalculatorInputProps> = ({ label, value, onChange, symbol, placeholder, error }) => {
  const symbolMap = {
    USD: '$',
    INR: '₹',
    Hours: 'Hrs',
  };
  
  const inputId = label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div>
      <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <span className="text-gray-500 sm:text-sm">{symbolMap[symbol]}</span>
        </div>
        <input
          id={inputId}
          type="number"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          min="0"
          className={`w-full pl-8 pr-3 py-2 border rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 transition-colors
            ${error 
              ? 'border-red-500 dark:border-red-400 focus:ring-red-500 focus:border-red-500' 
              : 'border-gray-300 dark:border-gray-600 focus:ring-primary-500 focus:border-primary-500'}`
          }
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
        />
      </div>
      {error && <p id={`${inputId}-error`} className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};

interface ResultRowProps {
  label: string;
  value: string;
  isHighlighted?: boolean;
}

const ResultRow: React.FC<ResultRowProps> = ({ label, value, isHighlighted = false }) => (
  <div className={`flex justify-between items-center py-3 px-4 rounded-lg ${isHighlighted ? 'bg-primary-50 dark:bg-primary-900/50' : ''}`}>
    <p className="text-gray-600 dark:text-gray-300">{label}</p>
    <p className={`font-semibold ${isHighlighted ? 'text-primary-600 dark:text-primary-300' : 'text-gray-900 dark:text-white'}`}>{value}</p>
  </div>
);

const CalculatorIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-primary-500">
        <rect width="16" height="20" x="4" y="2" rx="2"></rect>
        <line x1="8" x2="16" y1="6" y2="6"></line>
        <line x1="16" x2="16" y1="14" y2="18"></line>
        <line x1="16" x2="12" y1="14" y2="14"></line>
        <line x1="12" x2="12" y1="14" y2="18"></line>
        <line x1="8" x2="8" y1="10" y2="18"></line>
    </svg>
);

const SunIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
    </svg>
);

const MoonIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
);

const DownloadIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="7 10 12 15 17 10"></polyline>
        <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>
);


const ThemeToggle: React.FC<{ theme: 'light' | 'dark'; toggleTheme: () => void }> = ({ theme, toggleTheme }) => {
    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-colors"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            {theme === 'light' ? (
                <MoonIcon className="h-5 w-5" />
            ) : (
                <SunIcon className="h-5 w-5" />
            )}
        </button>
    );
};


// --- Main App Component ---

export default function App() {
  const [billingRate, setBillingRate] = useState<InputValue>(100);
  const [dollarRate, setDollarRate] = useState<InputValue>(83.5);
  const [salary, setSalary] = useState<InputValue>(1440000);
  const [hours, setHours] = useState<InputValue>(2025);
  const [errors, setErrors] = useState<{ [key: string]: string | undefined }>({});
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
        setTheme(e.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleValueChange = (
    name: string,
    setter: React.Dispatch<React.SetStateAction<InputValue>>
  ) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;
      setter(value);

      if (value.trim() === '') {
          setErrors(prev => ({ ...prev, [name]: 'This field is required.' }));
          return;
      }

      const numValue = parseFloat(value);
      if (isNaN(numValue) || numValue < 0) {
          setErrors(prev => ({ ...prev, [name]: 'Please enter a valid, non-negative number.' }));
      } else {
          setErrors(prev => ({ ...prev, [name]: undefined }));
      }
  };


  const parsedInputs = useMemo(() => ({
    billingRate: parseFloat(String(billingRate)) || 0,
    dollarRate: parseFloat(String(dollarRate)) || 0,
    salary: parseFloat(String(salary)) || 0,
    hours: parseFloat(String(hours)) || 0,
  }), [billingRate, dollarRate, salary, hours]);

  const calculations = useMemo(() => {
    const { billingRate, dollarRate, salary, hours } = parsedInputs;
    
    const overheads = salary * 0.25;
    const totalCost = salary + overheads;
    const revenueUSD = billingRate * hours;
    const revenueINR = revenueUSD * dollarRate;
    
    const marginWithoutOverheads = revenueINR > 0 ? 1 - (salary / revenueINR) : 0;
    const marginWithOverheads = revenueINR > 0 ? 1 - (totalCost / revenueINR) : 0;

    return {
      overheads,
      totalCost,
      revenueUSD,
      revenueINR,
      marginWithoutOverheads,
      marginWithOverheads,
    };
  }, [parsedInputs]);

  const formatCurrency = (value: number, currency: 'USD' | 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 2,
    }).format(value);
  };
  
  const formatPercentage = (value: number) => {
    if (!isFinite(value)) return 'N/A';
    return `${(value * 100).toFixed(2)}%`;
  };
  
  const handleExportPDF = () => {
    const { jsPDF } = (window as any).jspdf;
    const html2canvas = (window as any).html2canvas;

    if (!resultsRef.current || !jsPDF || !html2canvas) {
      console.error("PDF generation libraries not loaded.");
      return;
    }

    html2canvas(resultsRef.current, { 
      scale: 2,
      useCORS: true,
      backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
     }).then((canvas: HTMLCanvasElement) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / canvasHeight;
      const imgWidth = pdfWidth - 20;
      const imgHeight = imgWidth / ratio;

      pdf.setFontSize(22);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Margin Calculation Report', pdfWidth / 2, 20, { align: 'center' });

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pdfWidth / 2, 28, { align: 'center' });

      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Input Parameters', 10, 45);

      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`- Billing Rate (per hour): ${formatCurrency(parsedInputs.billingRate, 'USD')}`, 12, 55);
      pdf.text(`- Dollar to INR Exchange Rate: ${formatCurrency(parsedInputs.dollarRate, 'INR')}`, 12, 62);
      pdf.text(`- Salary (per annum): ${formatCurrency(parsedInputs.salary, 'INR')}`, 12, 69);
      pdf.text(`- Billable Hours (per annum): ${parsedInputs.hours} Hrs`, 12, 76);
      
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Calculation Results', 10, 90);

      pdf.addImage(imgData, 'PNG', 10, 95, imgWidth, imgHeight);

      pdf.save('margin-calculator-report.pdf');
    });
  };


  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-gray-900 font-sans transition-colors duration-300">
      <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden transition-colors duration-300">
        <div className="p-6 md:p-8">
            <div className="flex justify-between items-start mb-6">
                 <header className="flex flex-col items-start text-left">
                    <div className="mb-3 p-3 bg-primary-100/60 dark:bg-primary-900/40 rounded-full">
                        <CalculatorIcon />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Margin Calculator</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Estimate your profitability.</p>
                </header>
                <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
            </div>
          
          <div className="space-y-6">
            {/* --- Inputs Section --- */}
            <div className="space-y-4">
              <CalculatorInput 
                label="Billing Rate (per hour)"
                symbol="USD"
                value={billingRate}
                onChange={handleValueChange('billingRate', setBillingRate)}
                placeholder="e.g. 100"
                error={errors.billingRate}
              />
              <CalculatorInput 
                label="Dollar to INR Exchange Rate"
                symbol="INR"
                value={dollarRate}
                onChange={handleValueChange('dollarRate', setDollarRate)}
                placeholder="e.g. 83.5"
                error={errors.dollarRate}
              />
              <CalculatorInput 
                label="Salary (per annum)"
                symbol="INR"
                value={salary}
                onChange={handleValueChange('salary', setSalary)}
                placeholder="e.g. 1440000"
                error={errors.salary}
              />
              <CalculatorInput 
                label="Billable Hours (per annum)"
                symbol="Hours"
                value={hours}
                onChange={handleValueChange('hours', setHours)}
                placeholder="e.g. 2025"
                error={errors.hours}
              />
            </div>

            <hr className="border-gray-200 dark:border-gray-600" />
            
            {/* --- Results Section --- */}
            <div>
                <div className="flex justify-between items-center mb-2 px-4">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Results</h2>
                  <button 
                    onClick={handleExportPDF}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-primary-600 dark:text-primary-300 bg-primary-50 dark:bg-primary-900/50 rounded-full hover:bg-primary-100 dark:hover:bg-primary-900 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 focus:ring-offset-white dark:focus:ring-offset-gray-800"
                    aria-label="Export results to PDF"
                  >
                    <DownloadIcon className="h-4 w-4" />
                    Export PDF
                  </button>
                </div>
                <div ref={resultsRef} className="space-y-2">
                  <ResultRow label="Overheads (25%)" value={formatCurrency(calculations.overheads, 'INR')} />
                  <ResultRow label="Total Cost" value={formatCurrency(calculations.totalCost, 'INR')} />
                  <ResultRow label="Revenue ($)" value={formatCurrency(calculations.revenueUSD, 'USD')} />
                  <ResultRow label="Revenue (₹)" value={formatCurrency(calculations.revenueINR, 'INR')} />
                  
                  <div className="pt-2 space-y-2">
                     <ResultRow 
                        label="Margin (w/o Overheads)" 
                        value={formatPercentage(calculations.marginWithoutOverheads)}
                        isHighlighted 
                      />
                      <ResultRow 
                        label="Margin (with Overheads)" 
                        value={formatPercentage(calculations.marginWithOverheads)}
                        isHighlighted 
                      />
                  </div>
                </div>
            </div>

          </div>
        </div>
      </div>
       <footer className="text-center mt-6">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Built with React & Tailwind CSS
        </p>
      </footer>
    </div>
  );
}