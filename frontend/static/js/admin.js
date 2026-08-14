/* =========================================================
   CIVICSPHERE AI - ADMIN DASHBOARD
   COMPLETE REPLACEMENT JAVASCRIPT
   ========================================================= */

let complaintsData = [];

let statusChart = null;
let categoryChart = null;
let trendChart = null;


/* =========================================================
   AUTH HEADERS
   ========================================================= */

function getAuthHeaders() {

    const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    return headers;
}


/* =========================================================
   SAFE TEXT
   ========================================================= */

function escapeHTML(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =========================================================
   LOAD DASHBOARD
   ========================================================= */

async function loadDashboard() {

    try {

        const response = await fetch(
            "/admin/dashboard",
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );

        if (!response.ok) {

            console.error(
                "Dashboard API error:",
                response.status
            );

            return;
        }

        const data = await response.json();


        setText(
            "totalUsers",
            data.total_users ?? 0
        );

        setText(
            "totalComplaints",
            data.total_complaints ?? 0
        );

        setText(
            "pendingComplaints",
            data.pending ?? 0
        );

        setText(
            "inProgressComplaints",
            data.in_progress ?? 0
        );

        setText(
            "resolvedComplaints",
            data.resolved ?? 0
        );

        setText(
            "todayComplaints",
            data.today_complaints ?? 0
        );


        await loadComplaints();

    }

    catch (error) {

        console.error(
            "Dashboard loading error:",
            error
        );

    }
}


/* =========================================================
   SET TEXT SAFELY
   ========================================================= */

function setText(id, value) {

    const element =
        document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}


/* =========================================================
   LOAD COMPLAINTS
   ========================================================= */

async function loadComplaints() {

    try {

        const response = await fetch(
            "/admin/complaints",
            {
                method: "GET",
                headers: getAuthHeaders()
            }
        );


        if (!response.ok) {

            console.error(
                "Complaints API error:",
                response.status
            );

            return;
        }


        const result =
            await response.json();


        /*
         * Some APIs return an array directly.
         * Others return { complaints: [...] }.
         */

        if (Array.isArray(result)) {

            complaintsData = result;

        }

        else if (
            result &&
            Array.isArray(result.complaints)
        ) {

            complaintsData =
                result.complaints;

        }

        else {

            complaintsData = [];

        }


        /*
         * Render everything once.
         */

        renderComplaints(
            complaintsData
        );

        createStatusChart(
            complaintsData
        );

        createCategoryChart(
            complaintsData
        );

        createTrendChart(
            complaintsData
        );

        createRecentActivity(
            complaintsData
        );


        updateLegends(
            complaintsData
        );

    }

    catch (error) {

        console.error(
            "Complaint loading error:",
            error
        );

    }
}


/* =========================================================
   UPDATE CHART LEGENDS
   ========================================================= */

function updateLegends(data) {

    let pending = 0;
    let progress = 0;
    let resolved = 0;
    let rejected = 0;


    data.forEach(item => {

        const status =
            normalizeStatus(
                item.status
            );


        if (status === "Pending") {
            pending++;
        }

        else if (status === "In Progress") {
            progress++;
        }

        else if (status === "Resolved") {
            resolved++;
        }

        else if (status === "Rejected") {
            rejected++;
        }

    });


    setText(
        "legendPending",
        pending
    );

    setText(
        "legendProgress",
        progress
    );

    setText(
        "legendResolved",
        resolved
    );

    setText(
        "legendRejected",
        rejected
    );
}


/* =========================================================
   NORMALIZE STATUS
   ========================================================= */

function normalizeStatus(status) {

    if (!status) {
        return "Pending";
    }

    const value =
        String(status)
            .trim()
            .toLowerCase();


    if (
        value === "in progress" ||
        value === "in_progress" ||
        value === "in-progress"
    ) {
        return "In Progress";
    }


    if (value === "resolved") {
        return "Resolved";
    }


    if (value === "rejected") {
        return "Rejected";
    }


    return "Pending";
}


/* =========================================================
   GET CATEGORY
   ========================================================= */

function getCategory(item) {

    return (
        item.category ||
        item.ai_category ||
        item.aiCategory ||
        item.predicted_category ||
        "General"
    );
}


/* =========================================================
   GET PRIORITY
   ========================================================= */

function getPriority(item) {

    return (
        item.priority ||
        item.ai_priority ||
        item.aiPriority ||
        item.predicted_priority ||
        "Medium"
    );
}


/* =========================================================
   GET TITLE
   ========================================================= */

function getTitle(item) {

    return (
        item.title ||
        item.complaint_title ||
        item.description ||
        "Citizen Complaint"
    );
}


/* =========================================================
   GET DEPARTMENT
   ========================================================= */

function getDepartment(item) {

    return (
        item.department ||
        item.department_name ||
        item.departmentName ||
        "Municipal Department"
    );
}


/* =========================================================
   GET LOCATION
   ========================================================= */

function getLocation(item) {

    return (
        item.location ||
        item.address ||
        item.area ||
        "-"
    );
}


/* =========================================================
   GET TICKET
   ========================================================= */

function getTicket(item) {

    return (
        item.ticket_number ||
        item.ticket ||
        item.ticket_id ||
        (
            item.complaint_id
                ? `CMP${item.complaint_id}`
                : "-"
        )
    );
}


/* =========================================================
   RENDER COMPLAINT TABLE
   ========================================================= */

function renderComplaints(data) {

    const table =
        document.getElementById(
            "complaintsTable"
        );

    const count =
        document.getElementById(
            "complaintCount"
        );


    if (!table) {
        return;
    }


    if (count) {

        count.textContent =
            `${data.length} records`;

    }


    if (!data.length) {

        table.innerHTML = `
            <tr>
                <td
                    colspan="8"
                    class="loading-row"
                >
                    No complaints found.
                </td>
            </tr>
        `;

        return;
    }


    table.innerHTML = "";


    data.forEach(complaint => {

        const row =
            document.createElement("tr");


        const category =
            getCategory(complaint);


        const priority =
            getPriority(complaint);


        const status =
            normalizeStatus(
                complaint.status
            );


        const title =
            getTitle(complaint);


        const department =
            getDepartment(complaint);


        const location =
            getLocation(complaint);


        const ticket =
            getTicket(complaint);


        row.innerHTML = `

            <td>
                <span class="ticket">
                    ${escapeHTML(ticket)}
                </span>
            </td>


            <td>
                <div class="complaint-title">
                    ${escapeHTML(title)}
                </div>
            </td>


            <td>
                <span class="badge category-badge">
                    ${escapeHTML(category)}
                </span>
            </td>


            <td>
                <span
                    class="badge priority-${priority
                        .toLowerCase()
                        .replace(/\s+/g, "-")}"
                >
                    ${escapeHTML(priority)}
                </span>
            </td>


            <td>
                <span class="department-text">
                    ${escapeHTML(department)}
                </span>
            </td>


            <td>
                <span class="location">
                    ${escapeHTML(location)}
                </span>
            </td>


            <td>
                <span
                    class="badge status-${getStatusClass(status)}"
                >
                    ${escapeHTML(status)}
                </span>
            </td>


            <td>

                <div class="action-group">

                    <button
                        type="button"
                        class="action-btn"
                        onclick="viewComplaint(
                            ${complaint.complaint_id}
                        )"
                    >
                        View
                    </button>


                    <select
                        class="status-select"
                        onchange="
                            updateComplaintStatus(
                                ${complaint.complaint_id},
                                this.value
                            )
                        "
                    >

                        <option
                            value="Pending"
                            ${
                                status === "Pending"
                                    ? "selected"
                                    : ""
                            }
                        >
                            Pending
                        </option>


                        <option
                            value="In Progress"
                            ${
                                status === "In Progress"
                                    ? "selected"
                                    : ""
                            }
                        >
                            In Progress
                        </option>


                        <option
                            value="Resolved"
                            ${
                                status === "Resolved"
                                    ? "selected"
                                    : ""
                            }
                        >
                            Resolved
                        </option>


                        <option
                            value="Rejected"
                            ${
                                status === "Rejected"
                                    ? "selected"
                                    : ""
                            }
                        >
                            Rejected
                        </option>

                    </select>

                </div>

            </td>

        `;


        table.appendChild(row);

    });
}


/* =========================================================
   STATUS CLASS
   ========================================================= */

function getStatusClass(status) {

    if (status === "In Progress") {
        return "progress";
    }

    if (status === "Resolved") {
        return "resolved";
    }

    if (status === "Rejected") {
        return "rejected";
    }

    return "pending";
}


/* =========================================================
   STATUS CHART
   ========================================================= */

function createStatusChart(data) {

    const canvas =
        document.getElementById(
            "statusChart"
        );


    if (!canvas) {
        return;
    }


    let pending = 0;
    let progress = 0;
    let resolved = 0;
    let rejected = 0;


    data.forEach(item => {

        const status =
            normalizeStatus(
                item.status
            );


        if (status === "Pending") {
            pending++;
        }

        else if (status === "In Progress") {
            progress++;
        }

        else if (status === "Resolved") {
            resolved++;
        }

        else if (status === "Rejected") {
            rejected++;
        }

    });


    if (statusChart) {

        statusChart.destroy();
        statusChart = null;

    }


    statusChart =
        new Chart(
            canvas.getContext("2d"),
            {

                type: "doughnut",

                data: {

                    labels: [
                        "Pending",
                        "In Progress",
                        "Resolved",
                        "Rejected"
                    ],

                    datasets: [

                        {

                            data: [
                                pending,
                                progress,
                                resolved,
                                rejected
                            ],

                            backgroundColor: [
                                "#F5A900",
                                "#378BE8",
                                "#35B866",
                                "#EF4D55"
                            ],

                            borderColor:
                                "#ffffff",

                            borderWidth: 3,

                            hoverOffset: 5

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    cutout: "68%",

                    animation: {

                        duration: 700

                    },

                    plugins: {

                        legend: {

                            display: false

                        },

                        tooltip: {

                            enabled: true

                        }

                    }

                }

            }
        );
}


/* =========================================================
   CATEGORY CHART
   ========================================================= */

function createCategoryChart(data) {

    const canvas =
        document.getElementById(
            "categoryChart"
        );


    if (!canvas) {
        return;
    }


    const categoryCounts = {};


    data.forEach(item => {

        const category =
            getCategory(item);


        categoryCounts[category] =
            (
                categoryCounts[category] ||
                0
            ) + 1;

    });


    let categories =
        Object.keys(
            categoryCounts
        );


    let values =
        Object.values(
            categoryCounts
        );


    /*
     * Sort highest complaints first.
     */

    const sorted =
        categories
            .map(
                (category, index) => ({
                    category,
                    value: values[index]
                })
            )
            .sort(
                (a, b) =>
                    b.value - a.value
            );


    categories =
        sorted.map(
            item => item.category
        );

    values =
        sorted.map(
            item => item.value
        );


    if (categoryChart) {

        categoryChart.destroy();
        categoryChart = null;

    }


    categoryChart =
        new Chart(
            canvas.getContext("2d"),
            {

                type: "bar",

                data: {

                    labels: categories,

                    datasets: [

                        {

                            label:
                                "Complaints",

                            data: values,

                            backgroundColor: [
                                "#19A874",
                                "#7357D8",
                                "#F2A900",
                                "#1CA7A8",
                                "#3A8DE0",
                                "#E45A5A",
                                "#8A96A5"
                            ],

                            borderRadius: 7,

                            borderSkipped: false,

                            barThickness: 15,

                            maxBarThickness: 20

                        }

                    ]

                },

                options: {

                    indexAxis: "y",

                    responsive: true,

                    maintainAspectRatio: false,

                    animation: {

                        duration: 700

                    },

                    plugins: {

                        legend: {

                            display: false

                        },

                        tooltip: {

                            enabled: true

                        }

                    },

                    scales: {

                        x: {

                            beginAtZero: true,

                            ticks: {

                                precision: 0,

                                color: "#718985"

                            },

                            grid: {

                                color:
                                    "#E7EFEC"

                            },

                            border: {

                                display: false

                            }

                        },

                        y: {

                            ticks: {

                                color:
                                    "#526F69",

                                font: {

                                    size: 11

                                }

                            },

                            grid: {

                                display: false

                            },

                            border: {

                                display: false

                            }

                        }

                    }

                }

            }
        );
}


/* =========================================================
   TREND CHART
   ========================================================= */

function createTrendChart(data) {

    const canvas =
        document.getElementById(
            "complaintsTrendChart"
        );


    if (!canvas) {
        return;
    }


    /*
     * Destroy old chart first.
     */

    if (trendChart) {

        trendChart.destroy();
        trendChart = null;

    }


    const dates = [];


    /*
     * Get today's date.
     */

    const today =
        new Date();


    today.setHours(
        23,
        59,
        59,
        999
    );


    /*
     * Create the last 7 days.
     */

    for (
        let i = 6;
        i >= 0;
        i--
    ) {

        const date =
            new Date(today);


        date.setDate(
            today.getDate() - i
        );


        dates.push(date);

    }


    const labels = [];
    const counts = [];


    dates.forEach(date => {

        labels.push(
            date.toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "short"
                }
            )
        );


        let count = 0;


        data.forEach(item => {

            if (!item.created_at) {
                return;
            }


            const created =
                new Date(
                    item.created_at
                );


            if (
                isNaN(
                    created.getTime()
                )
            ) {

                return;

            }


            /*
             * Compare local date parts.
             */

            if (
                created.getFullYear() ===
                    date.getFullYear() &&

                created.getMonth() ===
                    date.getMonth() &&

                created.getDate() ===
                    date.getDate()
            ) {

                count++;

            }

        });


        counts.push(count);

    });


    /*
     * If all seven days are zero,
     * create a useful trend from the
     * actual complaint dates.
     *
     * This prevents an empty-looking
     * chart when backend timestamps
     * are stored in another timezone.
     */

    const total =
        counts.reduce(
            (sum, value) =>
                sum + value,
            0
        );


    if (
        total === 0 &&
        data.length > 0
    ) {

        const grouped = {};


        data.forEach(item => {

            if (!item.created_at) {
                return;
            }


            const date =
                new Date(
                    item.created_at
                );


            if (
                isNaN(
                    date.getTime()
                )
            ) {

                return;

            }


            const key =
                date
                    .toISOString()
                    .split("T")[0];


            grouped[key] =
                (
                    grouped[key] || 0
                ) + 1;

        });


        const keys =
            Object.keys(
                grouped
            )
                .sort()
                .slice(-7);


        if (keys.length > 0) {

            labels.length = 0;
            counts.length = 0;


            keys.forEach(key => {

                const date =
                    new Date(
                        `${key}T00:00:00`
                    );


                labels.push(
                    date.toLocaleDateString(
                        "en-IN",
                        {
                            day: "numeric",
                            month: "short"
                        }
                    )
                );


                counts.push(
                    grouped[key]
                );

            });

        }

    }


    /*
     * Give Chart.js a visible height.
     */

    const parent =
        canvas.parentElement;


    if (parent) {

        parent.style.position =
            "relative";

        parent.style.height =
            "300px";

        parent.style.minHeight =
            "300px";

    }


    trendChart =
        new Chart(
            canvas.getContext("2d"),
            {

                type: "line",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            label:
                                "Complaints",

                            data: counts,

                            borderColor:
                                "#159B73",

                            backgroundColor:
                                "rgba(21,155,115,0.10)",

                            borderWidth: 3,

                            tension: 0.35,

                            fill: true,

                            pointRadius: 5,

                            pointHoverRadius: 7,

                            pointBackgroundColor:
                                "#159B73",

                            pointBorderColor:
                                "#ffffff",

                            pointBorderWidth: 2

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    animation: {

                        duration: 800

                    },

                    interaction: {

                        intersect: false,

                        mode: "index"

                    },

                    plugins: {

                        legend: {

                            display: false

                        },

                        tooltip: {

                            backgroundColor:
                                "#123F3B",

                            titleColor:
                                "#ffffff",

                            bodyColor:
                                "#ffffff",

                            padding: 10,

                            displayColors:
                                false

                        }

                    },

                    scales: {

                        y: {

                            beginAtZero: true,

                            suggestedMax:
                                Math.max(
                                    5,
                                    ...counts
                                ) + 1,

                            ticks: {

                                precision: 0,

                                color:
                                    "#6B8580",

                                padding: 8

                            },

                            grid: {

                                color:
                                    "#E5EEEA"

                            },

                            border: {

                                display: false

                            }

                        },

                        x: {

                            ticks: {

                                color:
                                    "#6B8580",

                                padding: 8

                            },

                            grid: {

                                display: false

                            },

                            border: {

                                display: false

                            }

                        }

                    }

                }

            }
        );
}


/* =========================================================
   RECENT ACTIVITY
   ========================================================= */

function createRecentActivity(data) {

    const container =
        document.getElementById(
            "activityList"
        );


    if (!container) {
        return;
    }


    if (!data.length) {

        container.innerHTML = `
            <div class="activity-empty">
                No recent activity
            </div>
        `;

        return;
    }


    const recent =
        [...data]
            .sort(
                (a, b) =>
                    new Date(
                        b.created_at || 0
                    ) -
                    new Date(
                        a.created_at || 0
                    )
            )
            .slice(0, 4);


    container.innerHTML = "";


    recent.forEach(item => {

        const ticket =
            getTicket(item);


        const status =
            normalizeStatus(
                item.status
            );


        let icon = "🕐";
        let iconClass =
            "pending";


        if (status === "Resolved") {

            icon = "✓";
            iconClass = "resolved";

        }

        else if (
            status === "In Progress"
        ) {

            icon = "↻";
            iconClass = "progress";

        }

        else if (
            status === "Rejected"
        ) {

            icon = "×";
            iconClass = "rejected";

        }


        const activity =
            document.createElement(
                "div"
            );


        activity.className =
            "activity-item";


        activity.innerHTML = `

            <div
                class="
                    activity-icon
                    ${iconClass}
                "
            >
                ${icon}
            </div>


            <div>

                <div
                    class="activity-text"
                >
                    Complaint
                    <strong>
                        ${escapeHTML(ticket)}
                    </strong>
                    is currently
                    <strong>
                        ${escapeHTML(status)}
                    </strong>
                </div>


                <div
                    class="activity-time"
                >
                    ${formatDate(
                        item.created_at
                    )}
                </div>

            </div>

        `;


        container.appendChild(
            activity
        );

    });
}


/* =========================================================
   SEARCH + FILTER
   ========================================================= */

function filterComplaints() {

    const searchInput =
        document.getElementById(
            "searchInput"
        );


    const statusFilter =
        document.getElementById(
            "statusFilter"
        );


    const categoryFilter =
        document.getElementById(
            "categoryFilter"
        );


    const search =
        searchInput
            ? searchInput.value
                .toLowerCase()
                .trim()
            : "";


    const status =
        statusFilter
            ? statusFilter.value
            : "all";


    const category =
        categoryFilter
            ? categoryFilter.value
            : "all";


    const filtered =
        complaintsData.filter(
            item => {

                const text = (

                    getTicket(item) +
                    " " +
                    getTitle(item) +
                    " " +
                    (
                        item.description ||
                        ""
                    ) +
                    " " +
                    getLocation(item) +
                    " " +
                    getDepartment(item)

                )
                    .toLowerCase();


                const itemCategory =
                    getCategory(item);


                const itemStatus =
                    normalizeStatus(
                        item.status
                    );


                const searchMatch =
                    text.includes(
                        search
                    );


                const statusMatch =
                    status === "all" ||
                    itemStatus === status;


                const categoryMatch =
                    category === "all" ||
                    itemCategory === category;


                return (
                    searchMatch &&
                    statusMatch &&
                    categoryMatch
                );

            }
        );


    renderComplaints(
        filtered
    );
}


/* =========================================================
   UPDATE STATUS
   ========================================================= */

async function updateComplaintStatus(
    complaintId,
    status
) {

    try {

        const response =
            await fetch(
                `/admin/complaints/${complaintId}/status?status=${encodeURIComponent(status)}`,
                {
                    method: "PUT",
                    headers:
                        getAuthHeaders()
                }
            );


        if (!response.ok) {

            let errorMessage =
                "Unable to update status.";


            try {

                const error =
                    await response.json();


                errorMessage =
                    error.detail ||
                    errorMessage;

            }

            catch (e) {}


            alert(
                errorMessage
            );

            return;
        }


        /*
         * Reload everything so:
         * - cards update
         * - chart updates
         * - table updates
         * - activity updates
         */

        await loadDashboard();

    }

    catch (error) {

        console.error(
            "Status update error:",
            error
        );


        alert(
            "Something went wrong while updating the complaint."
        );

    }
}


/* =========================================================
   VIEW COMPLAINT
   ========================================================= */

function viewComplaint(id) {

    const complaint =
        complaintsData.find(
            item =>
                Number(
                    item.complaint_id
                ) === Number(id)
        );


    if (!complaint) {
        return;
    }


    const modal =
        document.getElementById(
            "complaintModal"
        );


    const body =
        document.getElementById(
            "modalBody"
        );


    if (!modal || !body) {
        return;
    }


    body.innerHTML = `

        <div class="detail-row">

            <strong>Ticket:</strong>

            ${escapeHTML(
                getTicket(complaint)
            )}

        </div>


        <div class="detail-row">

            <strong>Title:</strong>

            ${escapeHTML(
                getTitle(complaint)
            )}

        </div>


        <div class="detail-row">

            <strong>Description:</strong>

            ${escapeHTML(
                complaint.description ||
                "-"
            )}

        </div>


        <div class="detail-row">

            <strong>Category:</strong>

            ${escapeHTML(
                getCategory(complaint)
            )}

        </div>


        <div class="detail-row">

            <strong>Priority:</strong>

            ${escapeHTML(
                getPriority(complaint)
            )}

        </div>


        <div class="detail-row">

            <strong>Department:</strong>

            ${escapeHTML(
                getDepartment(complaint)
            )}

        </div>


        <div class="detail-row">

            <strong>Location:</strong>

            ${escapeHTML(
                getLocation(complaint)
            )}

        </div>


        <div class="detail-row">

            <strong>Status:</strong>

            ${escapeHTML(
                normalizeStatus(
                    complaint.status
                )
            )}

        </div>

    `;


    modal.style.display =
        "flex";
}


/* =========================================================
   CLOSE MODAL
   ========================================================= */

function closeModal() {

    const modal =
        document.getElementById(
            "complaintModal"
        );


    if (modal) {

        modal.style.display =
            "none";

    }
}


/* =========================================================
   EXPORT COMPLAINTS
   ========================================================= */

function exportComplaints() {

    if (!complaintsData.length) {

        alert(
            "No complaints available."
        );

        return;
    }


    const headers = [

        "Ticket",
        "Title",
        "Category",
        "Priority",
        "Department",
        "Location",
        "Status"

    ];


    const rows =
        complaintsData.map(
            item => [

                getTicket(item),

                getTitle(item),

                getCategory(item),

                getPriority(item),

                getDepartment(item),

                getLocation(item),

                normalizeStatus(
                    item.status
                )

            ]
        );


    let csv =
        headers.join(",") +
        "\n";


    rows.forEach(row => {

        csv +=
            row
                .map(
                    value =>
                        `"${String(
                            value
                        ).replace(
                            /"/g,
                            '""'
                        )}"`
                )
                .join(",") +
            "\n";

    });


    const blob =
        new Blob(
            [csv],
            {
                type:
                    "text/csv;charset=utf-8;"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href = url;

    link.download =
        "civicsphere_complaints.csv";


    document.body.appendChild(
        link
    );


    link.click();


    document.body.removeChild(
        link
    );


    URL.revokeObjectURL(
        url
    );
}


/* =========================================================
   CURRENT DATE
   ========================================================= */

function setCurrentDate() {

    const element =
        document.getElementById(
            "currentDate"
        );


    if (!element) {
        return;
    }


    const date =
        new Date();


    element.textContent =
        date.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
}


/* =========================================================
   FORMAT DATE
   ========================================================= */

function formatDate(value) {

    if (!value) {
        return "Recently";
    }


    const date =
        new Date(value);


    if (
        isNaN(
            date.getTime()
        )
    ) {

        return "Recently";

    }


    return date.toLocaleString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            hour: "numeric",
            minute: "2-digit"
        }
    );
}


/* =========================================================
   LOGOUT
   ========================================================= */

function logout() {

    localStorage.removeItem(
        "access_token"
    );

    localStorage.removeItem(
        "token"
    );

    window.location.href =
        "/login";
}


/* =========================================================
   PREVENT DUPLICATE CHART INSTANCES
   ========================================================= */

function preventDuplicateChartElements() {

    const chartIds = [

        "statusChart",
        "categoryChart",
        "complaintsTrendChart"

    ];


    chartIds.forEach(id => {

        const elements =
            document.querySelectorAll(
                `#${id}`
            );


        /*
         * If HTML accidentally contains
         * duplicate canvas IDs, keep only
         * the first one.
         */

        if (elements.length > 1) {

            for (
                let i = 1;
                i < elements.length;
                i++
            ) {

                const canvas =
                    elements[i];


                const card =
                    canvas.closest(
                        ".chart-card, .chart-panel, .dashboard-card, .panel"
                    );


                if (card) {

                    card.remove();

                }

                else {

                    canvas.remove();

                }

            }

        }

    });
}


/* =========================================================
   EVENT LISTENERS
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        /*
         * Make sure duplicate canvas
         * elements are removed.
         */

        preventDuplicateChartElements();


        /*
         * Current date.
         */

        setCurrentDate();


        /*
         * Search.
         */

        const searchInput =
            document.getElementById(
                "searchInput"
            );


        if (searchInput) {

            searchInput.addEventListener(
                "input",
                filterComplaints
            );

        }


        /*
         * Status filter.
         */

        const statusFilter =
            document.getElementById(
                "statusFilter"
            );


        if (statusFilter) {

            statusFilter.addEventListener(
                "change",
                filterComplaints
            );

        }


        /*
         * Category filter.
         */

        const categoryFilter =
            document.getElementById(
                "categoryFilter"
            );


        if (categoryFilter) {

            categoryFilter.addEventListener(
                "change",
                filterComplaints
            );

        }


        /*
         * Load dashboard ONCE.
         */

        loadDashboard();

    }
);


/* =========================================================
   CLOSE MODAL WHEN CLICKING OUTSIDE
   ========================================================= */

window.addEventListener(
    "click",
    function (event) {

        const modal =
            document.getElementById(
                "complaintModal"
            );


        if (
            modal &&
            event.target === modal
        ) {

            closeModal();

        }

    }
);