import { useCallback, useEffect, useState } from "react";
import {
    Layers3,
    Search,
    RefreshCw,
    LogOut,
    Users,
    ChevronLeft,
    ChevronRight,
    CircleDollarSign,
    Filter,
    Inbox,
    Download
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import "../styles/dashboard.css";

const budgetOptions = [
    "Below ₹25,000",
    "₹25,000 - ₹1,00,000",
    "₹1,00,000 - ₹5,00,000",
    "₹5,00,000 - ₹10,00,000",
    "Above ₹10,00,000",
];

const statusOptions = ["new", "contacted", "qualified", "lost"];

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

function DashboardPage() {
    const navigate = useNavigate();

    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [budget, setBudget] = useState("");
    const [status, setStatus] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalEnquiries, setTotalEnquiries] = useState(0);
    const [filteredTotal, setFilteredTotal] = useState(0);

    const [exporting, setExporting] = useState(false);

    const fetchLeads = useCallback(async () => {
        setLoading(true);

        try {
            const response = await api.get("/admin/leads", {
                params: {
                    page,
                    limit: 10,
                    search,
                    budget,
                    status,
                },
            });

            const fetchedLeads = Array.isArray(response.data.data)
                ? response.data.data
                : response.data.data?.leads || [];

            const pagination = response.data.pagination || {};

            setLeads(fetchedLeads);
            setFilteredTotal(pagination.total ?? fetchedLeads.length);
            setTotalPages(pagination.totalPages ?? 1);
        } catch (error) {
            if (error.response?.status === 401) {
                toast.error("Your session has expired. Please log in again.");
                navigate("/admin/login", { replace: true });
                return;
            }

            toast.error(
                error.response?.data?.message || "Unable to load enquiries."
            );
        } finally {
            setLoading(false);
        }
    }, [page, search, budget, status, navigate]);

    useEffect(() => {
        fetchLeads();
    }, [fetchLeads]);

    useEffect(() => {
        const fetchTotalEnquiries = async () => {
            try {
                const response = await api.get("/admin/leads", {
                    params: {
                        page: 1,
                        limit: 1,
                    },
                });

                setTotalEnquiries(response.data.pagination?.total ?? 0);
            } catch (error) {
                console.error("Unable to fetch total enquiries:", error);
            }
        };

        fetchTotalEnquiries();
    }, []);

    const handleSearch = (event) => {
        event.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const handleFilterChange = (setter) => (event) => {
        setter(event.target.value);
        setPage(1);
    };

    const handleStatusUpdate = async (leadId, newStatus) => {
        setUpdatingId(leadId);

        try {
            await api.patch(`/admin/leads/${leadId}/status`, {
                status: newStatus,
            });

            toast.success("Lead status updated successfully.");
            await fetchLeads();
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Unable to update lead status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const handleLogout = async () => {
        try {
            await api.post("/auth/logout");
            toast.success("Logged out successfully.");
            navigate("/admin/login", { replace: true });
        } catch {
            toast.error("Unable to log out. Please try again.");
        }
    };

    const handleExport = async () => {
        setExporting(true);

        try {
            const response = await api.get("/admin/leads/export.csv", {
                params: {
                    search,
                    budget,
                    status,
                },
                responseType: "blob",
            });

            const url = window.URL.createObjectURL(response.data);
            const link = document.createElement("a");

            link.href = url;
            link.download = `leaddesk-leads-${new Date()
                .toISOString()
                .slice(0, 10)}.csv`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

            toast.success("CSV exported successfully.");
        } catch (error) {
            let message = "Unable to export enquiries.";

            if (error.response?.data instanceof Blob) {
                try {
                    const errorText = await error.response.data.text();
                    const errorData = JSON.parse(errorText);
                    message = errorData.message || message;
                } catch {
                    // Keep the default error message.
                }
            } else {
                message = error.response?.data?.message || message;
            }

            if (error.response?.status === 401) {
                toast.error("Your session has expired. Please log in again.");
                navigate("/admin/login", { replace: true });
                return;
            }

            toast.error(message);
        } finally {
            setExporting(false);
        }
    };

    const clearFilters = () => {
        setSearchInput("");
        setSearch("");
        setBudget("");
        setStatus("");
        setPage(1);
    };

    return (
        <div className="dashboard-page">
            <header className="dashboard-navbar">
                <a href="/" className="dashboard-brand">
                    <span className="brand-icon">
                        <Layers3 size={21} />
                    </span>
                    <span>LeadDesk</span>
                    <span className="admin-label">ADMIN</span>
                </a>

                <button className="logout-button" onClick={handleLogout}>
                    <LogOut size={17} />
                    <span>Logout</span>
                </button>
            </header>

            <main className="dashboard-main">
                <section className="dashboard-heading">
                    <div>
                        <span className="dashboard-eyebrow">WORKSPACE / OVERVIEW</span>
                        <h1>Enquiries</h1>
                        <p>Manage and keep track of incoming project enquiries.</p>
                    </div>

                    <div className="dashboard-heading-actions">
                        <button
                            className="refresh-button"
                            onClick={fetchLeads}
                            disabled={loading}
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "refresh-spin" : ""}
                            />
                            Refresh
                        </button>

                        <button
                            className="refresh-button export-button"
                            onClick={handleExport}
                            disabled={exporting}
                        >
                            <Download size={16} />
                            {exporting ? "Exporting..." : "Export CSV"}
                        </button>
                    </div>
                </section>

                <section className="overview-card">
                    <div className="overview-icon">
                        <Users size={22} />
                    </div>

                    <div>
                        <span className="overview-label">Total enquiries</span>
                        <h2>{totalEnquiries}</h2>
                        <p>Total enquiries received</p>
                    </div>

                    <div className="overview-decoration">
                        <CircleDollarSign size={90} />
                    </div>
                </section>

                <section className="leads-section">
                    <div className="leads-heading">
                        <div>
                            <h2>All enquiries</h2>
                            <p>Review customer information and update lead progress.</p>
                        </div>
                        <span className="results-count">
                            {filteredTotal} {filteredTotal === 1 ? "result" : "results"}
                        </span>
                    </div>

                    <div className="filter-panel">
                        <form className="search-form" onSubmit={handleSearch}>
                            <Search size={18} />
                            <input
                                type="search"
                                placeholder="Search name, email or phone..."
                                value={searchInput}
                                onChange={(event) => setSearchInput(event.target.value)}
                            />
                            <button type="submit">Search</button>
                        </form>

                        <div className="filter-control">
                            <Filter size={16} />
                            <select value={budget} onChange={handleFilterChange(setBudget)}>
                                <option value="">All budgets</option>
                                {budgetOptions.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-control">
                            <select value={status} onChange={handleFilterChange(setStatus)}>
                                <option value="">All statuses</option>
                                {statusOptions.map((option) => (
                                    <option key={option} value={option}>
                                        {option.charAt(0).toUpperCase() + option.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button className="clear-button" onClick={clearFilters}>
                            Clear filters
                        </button>
                    </div>

                    <div className="table-container">
                        <table className="leads-table">
                            <thead>
                                <tr>
                                    <th>CONTACT</th>
                                    <th>COMPANY</th>
                                    <th>BUDGET</th>
                                    <th>SUBMITTED</th>
                                    <th>STATUS</th>
                                </tr>
                            </thead>

                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="5" className="table-message">
                                            Loading enquiries...
                                        </td>
                                    </tr>
                                ) : leads.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="table-message">
                                            <Inbox size={25} />
                                            <span>No enquiries found.</span>
                                        </td>
                                    </tr>
                                ) : (
                                    leads.map((lead) => (
                                        <tr key={lead._id}>
                                            <td>
                                                <div className="contact-name">{lead.name}</div>
                                                <div className="contact-detail">{lead.email}</div>
                                                <div className="contact-detail">{lead.phone}</div>
                                            </td>

                                            <td>{lead.company}</td>

                                            <td className="budget-cell">{lead.budget}</td>

                                            <td>{formatDate(lead.createdAt)}</td>

                                            <td>
                                                <select
                                                    className={`status-select status-${lead.status}`}
                                                    value={lead.status}
                                                    disabled={updatingId === lead._id}
                                                    onChange={(event) =>
                                                        handleStatusUpdate(lead._id, event.target.value)
                                                    }
                                                    aria-label={`Status for ${lead.name}`}
                                                >
                                                    {statusOptions.map((option) => (
                                                        <option key={option} value={option}>
                                                            {option.charAt(0).toUpperCase() + option.slice(1)}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="pagination">
                        <span>
                            Page {page} of {totalPages}
                        </span>

                        <div className="pagination-actions">
                            <button
                                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                                disabled={page <= 1 || loading}
                                aria-label="Previous page"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <button
                                onClick={() =>
                                    setPage((previous) => Math.min(totalPages, previous + 1))
                                }
                                disabled={page >= totalPages || loading}
                                aria-label="Next page"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="dashboard-footer">
                LeadDesk · Enquiry Management Workspace
            </footer>
        </div>
    );
}

export default DashboardPage;
