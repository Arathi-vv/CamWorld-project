import React, { useEffect, useState } from 'react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, BarChart, Bar
} from 'recharts';
import { 
    IndianRupee, ShoppingCart, CreditCard, 
    FileText, TrendingUp, Calendar, Download, RefreshCw,
    Package, BarChart3, ArrowUpRight, PieChart as PieChartIcon,
    FileDown
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import * as api from '../../api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#00f3ff'];

const AdminReportsPage = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('Month'); // Today, Week, Month, Year
    const [error, setError] = useState('');
    const [lastUpdatedAt, setLastUpdatedAt] = useState(null);

    useEffect(() => {
        fetchReports();
    }, [timeRange]);

    const fetchReports = async () => {
        setLoading(true);
        setError('');
        try {
            const { data: result } = await api.fetchReports(timeRange);
            setData(result);
            setLastUpdatedAt(new Date());
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to fetch report data');
        } finally {
            setLoading(false);
        }
    };

    const downloadExcel = () => {
        if (!data) return;
        
        try {
            const wb = XLSX.utils.book_new();
            
            // 1. Executive Summary
            const execSummary = [
                { Metric: "Total Gross Revenue", Value: stats.revenue || 0 },
                { Metric: "Total Orders", Value: stats.orders || 0 },
                { Metric: "Paid Orders", Value: stats.paidOrders || 0 },
                { Metric: "Pending Orders", Value: stats.pendingOrders || 0 },
                { Metric: "Total Service Bookings", Value: stats.totalServices || 0 },
                { Metric: "Refund Amount", Value: stats.totalRefundAmount || 0 },
                { Metric: "Avg Rating", Value: reviewStats?.averageRating || 0 },
                { Metric: "Total Feedback", Value: stats.totalFeedback || 0 }
            ];
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(execSummary), "Executive Summary");
            
            // 2. Sales Data
            if (dailySales) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(dailySales), "Daily Sales");
            if (weeklySales) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(weeklySales), "Weekly Sales");
            if (monthlySales) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(monthlySales), "Monthly Sales");
            if (yearlySales) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(yearlySales), "Yearly Sales");
            
            // 3. Products
            if (topProducts) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(topProducts), "Top Products");
            
            // 4. Transactions & Refunds
            if (recentTransactions) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(recentTransactions.map(t => ({
                ID: t._id,
                Customer: t.user?.name || 'Guest',
                Amount: t.totalPrice,
                Method: t.paymentMethod,
                Date: new Date(t.paidAt).toLocaleDateString()
            }))), "Recent Transactions");
            
            if (recentRefunds) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(recentRefunds.map(r => ({
                ID: r._id,
                Amount: r.refundAmount,
                Status: r.status,
                Date: new Date(r.createdAt).toLocaleDateString()
            }))), "Recent Refunds");

            XLSX.writeFile(wb, `CamWorld_Business_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
        } catch (error) {
            console.error("Excel Generation Error:", error);
            alert("Failed to generate Excel report.");
        }
    };

    const downloadCSV = (reportData, filename, headers) => {
        if (!reportData || reportData.length === 0) return;
        
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += headers.join(",") + "\n";
        
        reportData.forEach(item => {
            const row = headers.map(header => {
                const key = header.toLowerCase().replace(/ /g, '');
                const val = item[key] || item[header] || '';
                return typeof val === 'string' ? `"${val}"` : val;
            });
            csvContent += row.join(",") + "\n";
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${filename}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (loading) return <div style={{ color: '#fff', padding: '2rem' }}>Loading Strategic Analytics...</div>;
    if (!data) return <div style={{ color: '#fff', padding: '2rem' }}>Failed to load analytics data.</div>;

    const { 
        stats = {}, monthlySales = [], topProducts = [], 
        recentTransactions = [], recentRefunds = [], paymentMethodStats = [],
        categoryRevenue = [], weeklySales = [], dailySales = [], yearlySales = [], reviewStats = {}
    } = data;
    const formatCurrency = (value) => `Rs. ${Number(value || 0).toLocaleString('en-IN')}`;
    const topRevenue = topProducts[0]?.revenue ? Number(topProducts[0].revenue) : 1;
    const rangeLabel = timeRange === 'Today' ? 'Today' : timeRange === 'Week' ? 'This Week' : timeRange === 'Year' ? 'This Year' : 'This Month';

    const generatePDF = () => {
        try {
            const doc = new jsPDF();
            const dateStr = new Date().toLocaleDateString();
            
            // Safety check for data
            if (!stats) throw new Error("Stats data is missing.");
            
            // Title & Header
            doc.setFillColor(59, 130, 246);
            doc.rect(0, 0, 210, 40, 'F');
            doc.setFontSize(24);
            doc.setTextColor(255, 255, 255);
            doc.text("CamWorld Enterprise Logistics", 14, 25);
            doc.setFontSize(12);
            doc.text("Comprehensive Strategic Sales Analytics", 14, 33);
            
            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text(`Report Identifier: CW-SR-${Math.random().toString(36).substring(7).toUpperCase()}`, 14, 48);
            doc.text(`Generated on: ${dateStr} ${new Date().toLocaleTimeString()}`, 14, 53);
            
            // 1. Executive Summary
            doc.setFontSize(16);
            doc.setTextColor(40, 40, 40);
            doc.text("1. Executive Summary", 14, 65);
            
            const summaryData = [
                ["Key Performance Indicator", "Current Value"],
                ["Total Gross Revenue", `INR ${stats.revenue?.toLocaleString('en-IN') || 0}`],
                ["Total Order Volume", stats.orders?.toString() || "0"],
                ["Successful Conversions", stats.paidOrders?.toString() || "0"],
                ["Pending Fulfillment", stats.pendingOrders?.toString() || "0"],
                ["Resource Efficiency (Services)", stats.totalServices?.toString() || "0"],
                ["Total Refund/Loss Provisions", `INR ${stats.totalRefundAmount?.toLocaleString('en-IN') || 0}`]
            ];
            
            autoTable(doc, {
                startY: 70,
                head: [summaryData[0]],
                body: summaryData.slice(1),
                theme: 'striped',
                headStyles: { fillColor: [59, 130, 246] },
                margin: { left: 14 }
            });
            
            let finalY = doc.lastAutoTable?.finalY || 100;

            // 2. Daily Sales Performance
            doc.setFontSize(16);
            doc.text("2. Daily Sales Trajectory (Last 14 Days)", 14, finalY + 15);
            autoTable(doc, {
                startY: finalY + 20,
                head: [['Date Instance', 'Revenue (INR)', 'Volume']],
                body: dailySales?.map(d => [d.name, d.sales?.toLocaleString('en-IN') || '0', d.orders]) || [['No Data', '0', '0']],
                theme: 'grid',
                headStyles: { fillColor: [16, 185, 129] }
            });
            
            finalY = doc.lastAutoTable?.finalY || (finalY + 40);

            // 3. Weekly Trends
            if (finalY > 240) { doc.addPage(); finalY = 20; }
            doc.setFontSize(16);
            doc.text("3. Weekly Aggregate Trends", 14, finalY + 15);
            autoTable(doc, {
                startY: finalY + 20,
                head: [['Time Horizon', 'Revenue (INR)', 'Volume']],
                body: weeklySales?.map(w => [w.name, w.sales?.toLocaleString('en-IN') || '0', w.orders]) || [['No Data', '0', '0']],
                theme: 'striped',
                headStyles: { fillColor: [245, 158, 11] }
            });

            // 4. Monthly High-Level Report
            doc.addPage();
            doc.setFontSize(16);
            doc.text("4. Monthly Fiscal Comparison", 14, 20);
            autoTable(doc, {
                startY: 25,
                head: [['Fiscal Month', 'Gross Revenue (INR)', 'Conversion Count']],
                body: monthlySales?.map(m => [m.name, m.sales?.toLocaleString('en-IN') || '0', m.orders]) || [['No Data', '0', '0']],
                theme: 'grid',
                headStyles: { fillColor: [139, 92, 246] }
            });

            finalY = doc.lastAutoTable?.finalY || 100;

            // 5. Yearly Annual Report
            doc.setFontSize(16);
            doc.text("5. Annual Performance Review", 14, finalY + 15);
            autoTable(doc, {
                startY: finalY + 20,
                head: [['Fiscal Year', 'Gross Revenue (INR)', 'Total Conversions']],
                body: yearlySales?.map(y => [y.name, y.sales?.toLocaleString('en-IN') || '0', y.orders]) || [['No Data', '0', '0']],
                theme: 'striped',
                headStyles: { fillColor: [0, 243, 255] }
            });

            finalY = doc.lastAutoTable?.finalY || 180;

            // 6. Product-Wise Performance Analysis
            if (finalY > 220) { doc.addPage(); finalY = 20; } else { finalY += 15; }
            doc.setFontSize(16);
            doc.text("6. Inventory & Product-Wise Intelligence", 14, finalY);
            autoTable(doc, {
                startY: finalY + 5,
                head: [['Product Specification', 'Units Dispatched', 'Total Revenue Yield']],
                body: topProducts?.map(p => [p.name, p.totalQty, p.revenue?.toLocaleString('en-IN') || '0']) || [['No Data', '0', '0']],
                theme: 'striped',
                headStyles: { fillColor: [59, 130, 246] }
            });

            // 7. Recent Transactions
            doc.addPage();
            doc.setFontSize(16);
            doc.text("7. Recent Business Transactions", 14, 20);
            autoTable(doc, {
                startY: 25,
                head: [['Transaction ID', 'Client Instance', 'Amount (INR)', 'Method', 'Timestamp']],
                body: recentTransactions?.map(t => [
                    t._id.substring(t._id.length - 8).toUpperCase(),
                    t.user?.name || 'Guest',
                    t.totalPrice?.toLocaleString('en-IN') || '0',
                    t.paymentMethod || 'N/A',
                    new Date(t.paidAt).toLocaleDateString()
                ]) || [['No Data', '', '', '', '']],
                theme: 'grid',
                headStyles: { fillColor: [139, 92, 246] }
            });

            finalY = doc.lastAutoTable?.finalY || 100;

            // 8. Refund & Liability Ledger
            doc.setFontSize(16);
            doc.text("8. Refund & Liability Ledger", 14, finalY + 15);
            autoTable(doc, {
                startY: finalY + 20,
                head: [['Refund ID', 'Value (INR)', 'Processing Status', 'Creation Date']],
                body: recentRefunds?.map(r => [
                    r._id.substring(r._id.length - 8).toUpperCase(),
                    r.refundAmount?.toLocaleString('en-IN') || '0',
                    r.status?.toUpperCase() || 'N/A',
                    new Date(r.createdAt).toLocaleDateString()
                ]) || [['No Data', '', '', '']],
                theme: 'striped',
                headStyles: { fillColor: [239, 68, 68] }
            });
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150);
                doc.text(`CamWorld Proprietary Intelligence Report - Page ${i} of ${pageCount}`, 14, 285);
            }

            doc.save(`CamWorld_Executive_Report_${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (error) {
            console.error("PDF Generation Error:", error);
            alert(`Failed to generate PDF: ${error.message}`);
        }
    };

    return (
        <div style={{ paddingBottom: '3rem', color: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', margin: 0, fontWeight: '700' }}>Executive Business Reports</h1>
                    <p style={{ color: '#9ca3af', marginTop: '0.4rem' }}>Unified intelligence from sales, revenue, and refund operations.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                        onClick={fetchReports}
                        style={{ ...filterSelectStyle, display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <RefreshCw size={16} /> REFRESH
                    </button>
                    <button 
                        onClick={generatePDF}
                        style={{ ...filterSelectStyle, display: 'flex', alignItems: 'center', gap: '8px', background: '#3b82f6', color: '#fff', border: 'none' }}
                    >
                        <FileDown size={16} /> DOWNLOAD PDF
                    </button>
                    <button 
                        onClick={downloadExcel}
                        style={{ ...filterSelectStyle, display: 'flex', alignItems: 'center', gap: '8px', background: '#10b981', color: '#fff', border: 'none' }}
                    >
                        <Download size={16} /> DOWNLOAD EXCEL
                    </button>
                    <select 
                        style={filterSelectStyle}
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                    >
                        <option value="Today">Today</option>
                        <option value="Week">This Week</option>
                        <option value="Month">This Month</option>
                        <option value="Year">This Year</option>
                    </select>
                    <div style={syncBoxStyle}>
                        <Calendar size={14} /> Synced: {lastUpdatedAt ? lastUpdatedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                    </div>
                    <div style={rangeTotalsBoxStyle}>
                        <div style={{ color: '#9ca3af', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {rangeLabel} Totals
                        </div>
                        <div style={{ marginTop: '2px', color: '#e5e7eb', fontSize: '0.82rem', fontWeight: '700' }}>
                            Orders: {stats.orders || 0}
                        </div>
                        <div style={{ marginTop: '1px', color: '#93c5fd', fontSize: '0.8rem', fontWeight: '700' }}>
                            Revenue: {formatCurrency(stats.revenue)}
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div style={{ marginBottom: '1.5rem', padding: '0.9rem 1rem', borderRadius: '10px', border: '1px solid rgba(239, 68, 68, 0.35)', background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5' }}>
                    {error}
                </div>
            )}

            {/* 1. Summary Cards (Revenue, Orders, Payments, Refunds) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <SummaryCard
                    label="Total Revenue"
                    value={formatCurrency(stats.revenue)}
                    icon={<IndianRupee />}
                    color="#10b981"
                    trend="+12.5%"
                />
                <SummaryCard
                    label="Total Orders"
                    value={stats.orders}
                    icon={<ShoppingCart />}
                    color="#3b82f6"
                    trend="+8.2%"
                />
                <SummaryCard
                    label="Successful Payments"
                    value={stats.paidOrders}
                    icon={<CreditCard />}
                    color="#00f3ff"
                    subText={`${formatCurrency((stats.revenue || 0) / (stats.paidOrders || 1))} Avg / Order`}
                />
                <SummaryCard
                    label="Total Refunds"
                    value={formatCurrency(stats.totalRefundAmount)}
                    icon={<TrendingUp />}
                    color="#ef4444"
                    subText={`${stats.totalRefunds} Requests Processed`}
                />
                <SummaryCard
                    label="Average Rating"
                    value={`${reviewStats?.averageRating || 0} / 5`}
                    icon={<FileText />}
                    color="#f59e0b"
                    subText={`${reviewStats?.approvedReviews || 0} Approved Reviews`}
                />
                <SummaryCard
                    label="Feedback Queue"
                    value={stats.pendingFeedback || 0}
                    icon={<Calendar />}
                    color="#8b5cf6"
                    subText={`${stats.totalFeedback || 0} Total Feedback`}
                />
            </div>

            {/* 2. Charts Section (Sales, Growth, Payment Methods) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Monthly Sales Volume (Bar Chart) */}
                <div style={containerStyle}>
                    <div style={chartHeaderStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <BarChart3 size={18} color="#3b82f6" />
                            <h3 style={chartTitleStyle}>Monthly Sales Volume</h3>
                        </div>
                        <button onClick={() => downloadCSV(monthlySales, 'monthly_sales', ['name', 'sales', 'orders'])} style={iconBtnStyle} title="Download Report">
                            <Download size={14} />
                        </button>
                    </div>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlySales}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2d3035" vertical={false} />
                                <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                                <Bar dataKey="sales" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Revenue Growth (Line/Area Chart) */}
                <div style={containerStyle}>
                    <div style={chartHeaderStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <TrendingUp size={18} color="#10b981" />
                            <h3 style={chartTitleStyle}>Revenue Growth Curve</h3>
                        </div>
                    </div>
                    <div style={{ height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={monthlySales}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#2d3035" vertical={false} />
                                <XAxis dataKey="name" stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} />
                                <YAxis stroke="#6b7280" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `Rs.${Math.round((val || 0) / 1000)}k`} />
                                <Tooltip contentStyle={tooltipStyle} />
                                <Area type="monotone" dataKey="sales" stroke="#10b981" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                {/* Payment Methods (Pie Chart) */}
                <div style={containerStyle}>
                    <h3 style={{ ...chartTitleStyle, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <PieChartIcon size={18} color="#8b5cf6" /> Payment Method Mix
                    </h3>
                    <div style={{ height: '280px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={paymentMethodStats} 
                                    cx="50%" 
                                    cy="50%" 
                                    innerRadius={70} 
                                    outerRadius={90} 
                                    paddingAngle={8} 
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {paymentMethodStats?.map((e, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Pie>
                                <Tooltip contentStyle={tooltipStyle} />
                                <Legend verticalAlign="bottom" height={36}/>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Best Selling Products Statement */}
                <div style={containerStyle}>
                    <h3 style={{ ...chartTitleStyle, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <Package size={18} color="#f59e0b" /> Top Performance Products
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {topProducts?.slice(0, 5).map((prod, idx) => (
                            <div key={idx} style={productRowStyle}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                                    <span style={{ fontSize: '0.85rem', color: '#e0e0e0', fontWeight: '600' }}>{prod.name}</span>
                                    <span style={{ fontSize: '0.85rem', color: '#fff' }}>{formatCurrency(prod.revenue)}</span>
                                </div>
                                <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                                    <div style={{ width: `${Math.max(0, Math.min(100, (Number(prod.revenue || 0) / topRevenue) * 100))}%`, height: '100%', background: COLORS[idx % COLORS.length], borderRadius: '10px' }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div style={containerStyle}>
                    <h3 style={{ ...chartTitleStyle, marginBottom: '1rem' }}>Rating Distribution</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {(reviewStats?.ratingDistribution || []).map((entry) => {
                            const maxCount = Math.max(
                                ...(reviewStats?.ratingDistribution || [{ count: 1 }]).map((item) => item.count),
                                1
                            );
                            const width = (entry.count / maxCount) * 100;

                            return (
                                <div key={entry.stars} style={{ display: 'grid', gridTemplateColumns: '70px 1fr 40px', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ color: '#fbbf24', fontSize: '0.8rem' }}>{entry.stars} Star</span>
                                    <div style={{ height: '7px', borderRadius: '8px', background: 'rgba(255,255,255,0.08)' }}>
                                        <div style={{ width: `${width}%`, height: '100%', borderRadius: '8px', background: '#f59e0b' }} />
                                    </div>
                                    <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>{entry.count}</span>
                                </div>
                            );
                        })}
                    </div>
                    <p style={{ marginTop: '1rem', marginBottom: 0, color: '#9ca3af', fontSize: '0.85rem' }}>
                        Pending: {reviewStats?.pendingReviews || 0} | Rejected: {reviewStats?.rejectedReviews || 0}
                    </p>
                </div>

                <div style={containerStyle}>
                    <h3 style={{ ...chartTitleStyle, marginBottom: '1rem' }}>Top Rated Products</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {(reviewStats?.topRatedProducts || []).length === 0 && (
                            <p style={{ margin: 0, color: '#9ca3af' }}>No ratings available yet.</p>
                        )}
                        {(reviewStats?.topRatedProducts || []).map((item, index) => (
                            <div key={`${item.name}-${index}`} style={productRowStyle}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                    <span style={{ fontSize: '0.85rem', color: '#e0e0e0', fontWeight: '600' }}>{item.name}</span>
                                    <span style={{ fontSize: '0.85rem', color: '#fbbf24' }}>{item.avgRating} / 5</span>
                                </div>
                                <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{item.reviewCount} ratings</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* 3. Tables Section (Recent Transactions, Refund List) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))', gap: '1.5rem' }}>
                {/* Recent Transactions */}
                <div style={containerStyle}>
                    <div style={chartHeaderStyle}>
                        <h3 style={chartTitleStyle}>Recent Successful Transactions</h3>
                        <button onClick={() => downloadCSV(recentTransactions, 'recent_transactions', ['_id', 'totalPrice', 'paymentMethod', 'paidAt'])} style={linkBtnStyle}>
                            <Download size={14} /> EXPORT
                        </button>
                    </div>
                    <div className="table-responsive">
                        <table style={tableStyle}>
                            <thead>
                                <tr style={tableHeaderRowStyle}>
                                    <th style={thSmallStyle}>Order ID</th>
                                    <th style={thSmallStyle}>Customer</th>
                                    <th style={thSmallStyle}>Amount</th>
                                    <th style={thSmallStyle}>Method</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentTransactions?.map((tx, idx) => (
                                    <tr key={idx} style={tableRowStyle} className="table-row-hover">
                                        <td style={tdSmallStyle}>#{tx._id.substring(tx._id.length - 6).toUpperCase()}</td>
                                        <td style={tdSmallStyle}>{tx.user?.name || 'Guest'}</td>
                                        <td style={{ ...tdSmallStyle, color: '#fff', fontWeight: '700' }}>{formatCurrency(tx.totalPrice)}</td>
                                        <td style={tdSmallStyle}>
                                            <span style={methodBadgeStyle}>{tx.paymentMethod}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Refund List */}
                <div style={containerStyle}>
                    <div style={chartHeaderStyle}>
                        <h3 style={chartTitleStyle}>Recent Refund Ledger</h3>
                        <button onClick={() => downloadCSV(recentRefunds, 'refund_ledger', ['_id', 'refundAmount', 'status', 'createdAt'])} style={linkBtnStyle}>
                            <Download size={14} /> EXPORT
                        </button>
                    </div>
                    <div className="table-responsive">
                        <table style={tableStyle}>
                            <thead>
                                <tr style={tableHeaderRowStyle}>
                                    <th style={thSmallStyle}>Refund ID</th>
                                    <th style={thSmallStyle}>Amount</th>
                                    <th style={thSmallStyle}>Status</th>
                                    <th style={thSmallStyle}>Request Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentRefunds?.map((ref, idx) => (
                                    <tr key={idx} style={tableRowStyle} className="table-row-hover">
                                        <td style={tdSmallStyle}>#{ref._id.substring(ref._id.length - 6).toUpperCase()}</td>
                                        <td style={{ ...tdSmallStyle, color: '#ef4444', fontWeight: '700' }}>{formatCurrency(ref.refundAmount)}</td>
                                        <td style={tdSmallStyle}>
                                            <span style={{ 
                                                ...statusBadgeStyle,
                                                color: ref.status === 'completed' ? '#00f3ff' : '#fbbf24', 
                                                background: ref.status === 'completed' ? 'rgba(0,243,255,0.1)' : 'rgba(251,191,36,0.1)',
                                                border: `1px solid ${ref.status === 'completed' ? 'rgba(0,243,255,0.2)' : 'rgba(251,191,36,0.2)'}`
                                            }}>
                                                {ref.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td style={tdSmallStyle}>{new Date(ref.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Sub-components
const SummaryCard = ({ label, value, icon, color, trend, subText }) => (
    <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                    <h3 style={cardLabelStyle}>{label}</h3>
                    {trend && (
                        <span style={{ fontSize: '0.7rem', color: trend.startsWith('+') ? '#10b981' : '#ef4444', display: 'flex', alignItems: 'center', gap: '2px', fontWeight: '700' }}>
                            <ArrowUpRight size={10} /> {trend}
                        </span>
                    )}
                </div>
                <p style={cardValueStyle}>{value || 0}</p>
                {subText && <p style={cardSubTextStyle}>{subText}</p>}
            </div>
            <div style={{ ...iconBoxStyle, background: `${color}15`, color: color }}>
                {React.cloneElement(icon, { size: 22 })}
            </div>
        </div>
    </div>
);

// Styles
const containerStyle = {
    background: '#111315',
    borderRadius: '20px',
    border: '1px solid #2d3035',
    padding: '1.75rem',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
};

const filterSelectStyle = {
    background: '#111315',
    color: '#fff',
    border: '1px solid #2d3035',
    borderRadius: '10px',
    padding: '8px 15px',
    fontSize: '0.85rem',
    outline: 'none',
    cursor: 'pointer'
};

const syncBoxStyle = {
    background: 'rgba(255,255,255,0.03)',
    padding: '8px 15px',
    borderRadius: '10px',
    border: '1px solid #2d3035',
    color: '#6b7280',
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
};

const rangeTotalsBoxStyle = {
    background: 'rgba(59,130,246,0.08)',
    padding: '8px 12px',
    borderRadius: '10px',
    border: '1px solid rgba(59,130,246,0.35)',
    minWidth: '180px'
};

const cardStyle = {
    background: '#111315',
    padding: '1.5rem',
    borderRadius: '20px',
    border: '1px solid #2d3035',
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
    position: 'relative',
    overflow: 'hidden'
};

const cardLabelStyle = {
    color: '#9ca3af',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    margin: 0,
    fontWeight: '600'
};

const cardValueStyle = {
    fontSize: '1.75rem',
    fontWeight: '800',
    color: '#fff',
    margin: 0,
    letterSpacing: '-0.02em'
};

const cardSubTextStyle = {
    fontSize: '0.7rem',
    color: '#6b7280',
    marginTop: '8px',
    margin: 0
};

const iconBoxStyle = {
    padding: '12px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: '1rem'
};

const chartHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem'
};

const chartTitleStyle = {
    margin: 0,
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff'
};

const iconBtnStyle = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid #2d3035',
    color: '#9ca3af',
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s'
};

const linkBtnStyle = {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid #2d3035',
    color: '#9ca3af',
    padding: '8px 14px',
    borderRadius: '8px',
    fontSize: '0.75rem',
    fontWeight: '700',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
};

const productRowStyle = {
    padding: '14px',
    background: 'rgba(255,255,255,0.02)',
    borderRadius: '14px',
    border: '1px solid rgba(255,255,255,0.03)'
};

const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '0.5rem'
};

const tableHeaderRowStyle = {
    textAlign: 'left',
    borderBottom: '1px solid #2d3035'
};

const tableRowStyle = {
    borderBottom: '1px solid rgba(255,255,255,0.02)',
    transition: 'background 0.2s'
};

const thSmallStyle = {
    padding: '1rem 0.5rem',
    fontSize: '0.7rem',
    color: '#6b7280',
    textTransform: 'uppercase',
    fontWeight: '700',
    letterSpacing: '0.05em'
};

const tdSmallStyle = {
    padding: '1.2rem 0.5rem',
    fontSize: '0.8rem',
    color: '#9ca3af'
};

const methodBadgeStyle = {
    fontSize: '0.65rem',
    fontWeight: '800',
    color: '#8b5cf6',
    background: 'rgba(139,92,246,0.1)',
    padding: '3px 8px',
    borderRadius: '6px',
    textTransform: 'uppercase'
};

const statusBadgeStyle = {
    padding: '3px 8px',
    borderRadius: '6px',
    fontSize: '0.65rem',
    fontWeight: '800'
};

const tooltipStyle = {
    background: '#111315',
    border: '1px solid #2d3035',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
    color: '#fff'
};

export default AdminReportsPage;

