'use client';

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { Dataset } from '@/lib/data';
import clsx from 'clsx';
import { Search, ChevronDown, Check, GripVertical } from 'lucide-react';

interface ChartWrapperProps {
    dataset: Dataset;
}

// Predefined palette for better aesthetics than random generation
const PALETTE = [
    '#2563eb', // blue-600
    '#dc2626', // red-600
    '#16a34a', // green-600
    '#d97706', // amber-600
    '#9333ea', // purple-600
    '#db2777', // pink-600
    '#0891b2', // cyan-600
    '#4f46e5', // indigo-600
    '#ea580c', // orange-600
    '#65a30d', // lime-600
];

const stringToColor = (str: string, index: number) => {
    return PALETTE[index % PALETTE.length];
};

export default function ChartWrapper({ dataset }: ChartWrapperProps) {
    const [selectedCountries, setSelectedCountries] = useState<string[]>(['United States', 'China']);
    const [searchTerm, setSearchTerm] = useState('');
    const [metric, setMetric] = useState<'nominal' | 'ppp'>('nominal');
    const [hiddenSeries, setHiddenSeries] = useState<string[]>([]);

    // Layout State
    const [isStacked, setIsStacked] = useState(false);
    const [sidebarWidth, setSidebarWidth] = useState(320);
    const [sidebarHeight, setSidebarHeight] = useState(400); // Default height for stacked mode

    // Resizing State
    const [isResizingWidth, setIsResizingWidth] = useState(false);
    const [isResizingHeight, setIsResizingHeight] = useState(false);

    const [windowDimensions, setWindowDimensions] = useState({ width: 0, height: 0 });
    const sidebarRef = useRef<HTMLDivElement>(null);

    // Initialize window dimensions and listen for resize
    useEffect(() => {
        const handleResize = () => {
            setWindowDimensions({ width: window.innerWidth, height: window.innerHeight });
            // Auto-stack on mobile
            if (window.innerWidth < 768) {
                setIsStacked(true);
            }
        };

        // Initial set
        handleResize();

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const allCountries = useMemo(() => {
        return dataset.nominal.map(c => c.name).sort();
    }, [dataset]);

    const filteredCountries = useMemo(() => {
        return allCountries.filter(c => c.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [allCountries, searchTerm]);

    const toggleCountry = (country: string) => {
        setSelectedCountries(prev =>
            prev.includes(country)
                ? prev.filter(c => c !== country)
                : [...prev, country]
        );
        // Reset hidden state for this country if re-selected
        if (hiddenSeries.includes(country)) {
            setHiddenSeries(prev => prev.filter(c => c !== country));
        }
    };

    const chartData = useMemo(() => {
        const activeData = metric === 'nominal' ? dataset.nominal : dataset.ppp;

        // Filter years for PPP to start from 1980
        const filteredYears = metric === 'ppp'
            ? dataset.years.filter(y => parseInt(y) >= 1980)
            : dataset.years;

        const dataByYear: any[] = filteredYears.map(year => {
            const point: any = { year };
            selectedCountries.forEach(countryName => {
                const country = activeData.find(c => c.name === countryName);
                if (country) {
                    point[countryName] = country.data[year];
                }
            });
            return point;
        });
        return dataByYear;
    }, [dataset, selectedCountries, metric]);

    // Start Resizing Handlers
    const startResizingWidth = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsResizingWidth(true);
    }, []);

    const startResizingHeight = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsResizingHeight(true);
    }, []);

    const stopResizing = useCallback(() => {
        setIsResizingWidth(false);
        setIsResizingHeight(false);
    }, []);

    const resize = useCallback(
        (e: MouseEvent) => {
            if (isResizingWidth) {
                const newWidth = e.clientX;
                // Logic: specific to width resizing (Sidebar Mode)
                if (newWidth > 200) {
                    setSidebarWidth(newWidth);

                    // Check transition to Stacked Mode
                    // Trigger if width > 25% of window width
                    if (windowDimensions.width > 768 && newWidth > windowDimensions.width * 0.25) {
                        setIsStacked(true);
                        setSidebarHeight(windowDimensions.height * 0.4); // Default to 40% height when switching
                        setIsResizingWidth(false); // Stop width resizing
                    }
                }
            } else if (isResizingHeight) {
                const newHeight = e.clientY;
                // Logic: specific to height resizing (Stacked Mode)
                // Use absolute mouse position as the height of the top sidebar
                if (newHeight > 150) {
                    setSidebarHeight(newHeight);

                    // Check transition to Side-by-Side Mode
                    // Trigger if height < 40% of window height
                    if (windowDimensions.width > 768 && newHeight < windowDimensions.height * 0.4) {
                        setIsStacked(false);
                        setSidebarWidth(windowDimensions.width * 0.24); // Reset width to just below threshold
                        setIsResizingHeight(false); // Stop height resizing
                    }
                }
            }
        },
        [isResizingWidth, isResizingHeight, windowDimensions]
    );

    useEffect(() => {
        window.addEventListener('mousemove', resize);
        window.addEventListener('mouseup', stopResizing);
        return () => {
            window.removeEventListener('mousemove', resize);
            window.removeEventListener('mouseup', stopResizing);
        };
    }, [resize, stopResizing]);

    // Mobile always stacked
    const effectiveIsStacked = isStacked || (windowDimensions.width > 0 && windowDimensions.width < 768);

    // Dynamic Styles
    // Dynamic Styles
    const containerClass = clsx(
        "flex bg-slate-50 font-sans transition-all",
        effectiveIsStacked
            ? "flex-col min-h-screen overflow-auto"
            : "flex-row h-screen overflow-hidden"
    );

    // Size injection
    const sidebarStyle = effectiveIsStacked
        ? { width: '100%', height: windowDimensions.width < 768 ? '45vh' : sidebarHeight, minHeight: '300px' }
        : { width: sidebarWidth, height: '100%' };


    // Interactive Legend Handler - simply toggle the country selection
    const handleLegendClick = (e: any) => {
        const { value } = e;
        toggleCountry(value);
    };

    return (
        <div
            className={containerClass}
        >
            {/* Sidebar */}
            <div
                ref={sidebarRef}
                className={clsx(
                    "bg-white shadow-xl z-20 flex flex-col transition-all duration-75 relative",
                    effectiveIsStacked ? "border-b" : "border-r"
                )}
                style={sidebarStyle}
            >
                <div className="p-5 border-b bg-white sticky top-0 z-10">
                    <h1 className="text-2xl font-bold mb-4 bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
                        CapitaGraph
                    </h1>

                    <div className="flex bg-slate-100 p-1 rounded-lg mb-4">
                        <button
                            className={clsx(
                                "flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-all",
                                metric === 'nominal' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            )}
                            onClick={() => setMetric('nominal')}
                        >
                            Nominal
                        </button>
                        <button
                            className={clsx(
                                "flex-1 py-1.5 px-3 rounded-md text-sm font-medium transition-all",
                                metric === 'ppp' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            )}
                            onClick={() => setMetric('ppp')}
                        >
                            PPP
                        </button>
                    </div>

                    <div className="relative group">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search countries..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                    <div className="grid grid-cols-1 gap-1">
                        {filteredCountries.map(country => {
                            const isSelected = selectedCountries.includes(country);
                            return (
                                <div
                                    key={country}
                                    onClick={() => toggleCountry(country)}
                                    className={clsx(
                                        "flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-sm transition-all select-none border border-transparent",
                                        isSelected
                                            ? "bg-blue-50 text-blue-700 border-blue-100 font-medium"
                                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                    )}
                                >
                                    <span className="truncate">{country}</span>
                                    {isSelected && <Check className="h-4 w-4 text-blue-600" />}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {!effectiveIsStacked && (
                    <div className="p-3 border-t bg-slate-50 text-xs text-slate-400 text-center">
                        {selectedCountries.length} countries selected
                    </div>
                )}

                {/* Horizontal Handle (Visible only in Stacked Mode on Desktop) */}
                {effectiveIsStacked && windowDimensions.width > 768 && (
                    <div
                        className="h-1 hover:h-1.5 hover:bg-blue-400 cursor-row-resize bg-slate-200 z-30 transition-all flex items-center justify-center group w-full absolute bottom-0 left-0"
                        onMouseDown={startResizingHeight}
                    >
                        <div className="w-8 h-1 rounded-full bg-slate-300 group-hover:bg-blue-500" />
                    </div>
                )}
            </div>

            {/* Vertical Handle (Visible only in Side-by-Side Mode) */}
            {!effectiveIsStacked && (
                <div
                    className="w-1 hover:w-1.5 hover:bg-blue-400 cursor-col-resize bg-slate-200 z-30 transition-all flex items-center justify-center group"
                    onMouseDown={startResizingWidth}
                >
                    <div className="h-8 w-1 rounded-full bg-slate-300 group-hover:bg-blue-500" />
                </div>
            )}

            {/* Main Chart Area */}
            <div
                className={clsx(
                    "p-4 md:p-8 flex flex-col min-w-0 bg-slate-50/50",
                    effectiveIsStacked
                        ? "min-h-[500px] flex-shrink-0"
                        : "flex-1 h-full min-h-0"
                )}
            >
                <div className="bg-white rounded-2xl shadow-lg border border-slate-100 flex-1 flex flex-col overflow-hidden p-1">
                    <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                GDP per Capita Analysis
                            </h2>
                            <p className="text-sm text-slate-500">
                                {metric === 'nominal' ? 'Nominal (Current US$)' : 'PPP (Current International $)'}
                            </p>
                        </div>
                    </div>

                    <div className="flex-1 w-full p-2 md:p-4 min-h-0">
                        {selectedCountries.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis
                                        dataKey="year"
                                        stroke="#94a3b8"
                                        tick={{ fontSize: 12 }}
                                        tickLine={false}
                                        axisLine={{ stroke: '#e2e8f0' }}
                                        dy={10}
                                    />
                                    <YAxis
                                        stroke="#94a3b8"
                                        tick={{ fontSize: 12 }}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value) => `$${value >= 1000 ? (value / 1000).toFixed(0) + 'k' : value}`}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: '12px',
                                            border: 'none',
                                            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                            padding: '12px'
                                        }}
                                        itemStyle={{ fontSize: '13px', paddingTop: '2px', paddingBottom: '2px' }}
                                        labelStyle={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}
                                        formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                                    />
                                    <Legend
                                        onClick={handleLegendClick}
                                        wrapperStyle={{ paddingTop: '20px' }}
                                        formatter={(value, entry: any) => {
                                            const isHidden = hiddenSeries.includes(value);
                                            return (
                                                <span
                                                    className={clsx(
                                                        "text-sm font-medium cursor-pointer transition-colors px-2 py-1 rounded-md",
                                                        isHidden ? "text-slate-300 line-through decoration-2" : "text-slate-600 hover:text-slate-900"
                                                    )}
                                                >
                                                    {value}
                                                </span>
                                            );
                                        }}
                                    />
                                    {selectedCountries.map((country, index) => {
                                        const isHidden = hiddenSeries.includes(country);
                                        return (
                                            <Line
                                                key={country}
                                                type="monotone"
                                                dataKey={country}
                                                stroke={stringToColor(country, index)}
                                                strokeWidth={isHidden ? 0 : 2}
                                                dot={false}
                                                activeDot={!isHidden ? { r: 6, strokeWidth: 0 } : false}
                                                connectNulls
                                                hide={isHidden}
                                                animationDuration={300}
                                            />
                                        );
                                    })}
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
                                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                                    <Search className="w-8 h-8 text-slate-300" />
                                </div>
                                <div className="text-center">
                                    <p className="font-medium">No countries selected</p>
                                    <p className="text-sm">Select from the sidebar to visualize data</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
