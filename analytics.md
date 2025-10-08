# User Analytics API Documentation

## 📊 Analytics Endpoint

### **Get User Analytics** (Admin Only)

**Endpoint:** `GET /api/users/analytics/:id`

**Authorization:** Admin only

**Description:** Retrieves comprehensive analytics data for a specific user. The analytics data varies based on the user's role (Student, Teacher, or Admin). This endpoint is designed to provide data that can be visualized in graphs and charts on the frontend.

---

## 🔐 Request

```http
GET /api/users/analytics/507f1f77bcf86cd799439011
Cookie: token=your_jwt_token
```

**URL Parameters:**
- `id` (required) - The MongoDB ObjectId of the user

**Headers:**
- Requires admin authentication cookies

---

## 📈 Response Structure

### **Base Analytics (All Roles)**

```json
{
  "success": true,
  "analytics": {
    "userId": "507f1f77bcf86cd799439011",
    "userName": "John Doe",
    "userEmail": "john@example.com",
    "userRole": "student",
    "accountCreatedAt": "2025-01-15T10:30:00.000Z",
    "accountAge": 265
  }
}
```

---

## 👨‍🎓 Student Analytics

When requesting analytics for a **student**, the response includes:

```json
{
  "success": true,
  "analytics": {
    "userId": "507f1f77bcf86cd799439011",
    "userName": "John Doe",
    "userEmail": "john@example.com",
    "userRole": "student",
    "accountCreatedAt": "2025-01-15T10:30:00.000Z",
    "accountAge": 265,
    "studentAnalytics": {
      "totalEnrolledCourses": 5,
      "enrollmentTimeline": [
        {
          "courseName": "Introduction to JavaScript",
          "enrolledDate": "2025-02-01T00:00:00.000Z",
          "instructor": "Jane Smith"
        },
        {
          "courseName": "Advanced Node.js",
          "enrolledDate": "2025-03-15T00:00:00.000Z",
          "instructor": "John Teacher"
        }
      ],
      "instructorDistribution": [
        {
          "instructor": "Jane Smith",
          "coursesEnrolled": 3
        },
        {
          "instructor": "John Teacher",
          "coursesEnrolled": 2
        }
      ],
      "coursePopularity": [
        {
          "courseTitle": "Introduction to JavaScript",
          "totalStudents": 150
        },
        {
          "courseTitle": "Advanced Node.js",
          "totalStudents": 85
        }
      ],
      "averageClassSize": 95,
      "mostPopularCourse": {
        "courseTitle": "Introduction to JavaScript",
        "totalStudents": 150
      }
    }
  }
}
```

### **Student Analytics Fields:**

| Field | Type | Description | Graph Type |
|-------|------|-------------|------------|
| `totalEnrolledCourses` | Number | Total courses the student is enrolled in | KPI Card |
| `enrollmentTimeline` | Array | Timeline of course enrollments | Line Chart / Timeline |
| `instructorDistribution` | Array | Breakdown of courses by instructor | Pie Chart / Donut Chart |
| `coursePopularity` | Array | Student's courses sorted by popularity | Bar Chart |
| `averageClassSize` | Number | Average number of students across enrolled courses | KPI Card |
| `mostPopularCourse` | Object | The most popular course student is enrolled in | Highlight Card |

---

## 👨‍🏫 Teacher Analytics

When requesting analytics for a **teacher**, the response includes:

```json
{
  "success": true,
  "analytics": {
    "userId": "507f1f77bcf86cd799439012",
    "userName": "Jane Smith",
    "userEmail": "jane@example.com",
    "userRole": "teacher",
    "accountCreatedAt": "2024-09-01T10:30:00.000Z",
    "accountAge": 401,
    "teacherAnalytics": {
      "totalCoursesCreated": 8,
      "totalStudentsReached": 450,
      "averageStudentsPerCourse": 56,
      "coursePerformance": [
        {
          "courseId": "course_id_1",
          "courseTitle": "Introduction to JavaScript",
          "studentsEnrolled": 150,
          "createdAt": "2024-10-15T00:00:00.000Z"
        },
        {
          "courseId": "course_id_2",
          "courseTitle": "Advanced React",
          "studentsEnrolled": 120,
          "createdAt": "2025-01-20T00:00:00.000Z"
        }
      ],
      "creationTrend": [
        {
          "month": "2024-10",
          "coursesCreated": 2
        },
        {
          "month": "2024-11",
          "coursesCreated": 1
        },
        {
          "month": "2025-01",
          "coursesCreated": 3
        }
      ],
      "enrollmentDistribution": [
        {
          "courseTitle": "Introduction to JavaScript",
          "students": 150
        },
        {
          "courseTitle": "Advanced React",
          "students": 120
        }
      ],
      "mostPopularCourse": {
        "courseId": "course_id_1",
        "courseTitle": "Introduction to JavaScript",
        "studentsEnrolled": 150,
        "createdAt": "2024-10-15T00:00:00.000Z"
      },
      "leastPopularCourse": {
        "courseId": "course_id_8",
        "courseTitle": "Intro to Testing",
        "studentsEnrolled": 25,
        "createdAt": "2025-08-10T00:00:00.000Z"
      },
      "totalCoursesEnrolledIn": 2,
      "engagementRate": "56.25%"
    }
  }
}
```

### **Teacher Analytics Fields:**

| Field | Type | Description | Graph Type |
|-------|------|-------------|------------|
| `totalCoursesCreated` | Number | Total courses created by teacher | KPI Card |
| `totalStudentsReached` | Number | Sum of all students across all courses | KPI Card |
| `averageStudentsPerCourse` | Number | Average enrollment per course | KPI Card |
| `coursePerformance` | Array | All courses sorted by enrollment | Table / Bar Chart |
| `creationTrend` | Array | Courses created per month | Line Chart / Area Chart |
| `enrollmentDistribution` | Array | Student distribution across courses | Pie Chart / Bar Chart |
| `mostPopularCourse` | Object | Course with highest enrollment | Highlight Card |
| `leastPopularCourse` | Object | Course with lowest enrollment | Highlight Card |
| `totalCoursesEnrolledIn` | Number | Courses teacher is learning | KPI Card |
| `engagementRate` | String | Percentage-based engagement metric | Gauge Chart |

---

## 🔒 Admin Analytics

When requesting analytics for an **admin** user:

```json
{
  "success": true,
  "analytics": {
    "userId": "507f1f77bcf86cd799439013",
    "userName": "Admin User",
    "userEmail": "admin@example.com",
    "userRole": "admin",
    "accountCreatedAt": "2024-01-01T00:00:00.000Z",
    "accountAge": 645,
    "adminAnalytics": {
      "note": "Admin accounts have limited analytics",
      "accountInfo": {
        "role": "admin",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "accountAge": 645
      }
    }
  }
}
```

---

## 📊 Suggested Graph Visualizations

### **For Students:**

1. **Enrollment Timeline** (Line Chart)
   - X-axis: Date
   - Y-axis: Cumulative courses enrolled
   - Data: `enrollmentTimeline`

2. **Instructor Distribution** (Pie/Donut Chart)
   - Segments: Instructor names
   - Values: Number of courses
   - Data: `instructorDistribution`

3. **Course Popularity Comparison** (Horizontal Bar Chart)
   - X-axis: Total students
   - Y-axis: Course titles
   - Data: `coursePopularity`

4. **Key Metrics Dashboard**
   - Total Enrolled Courses (Big Number)
   - Average Class Size (Big Number)
   - Most Popular Course (Card)

---

### **For Teachers:**

1. **Course Creation Trend** (Line/Area Chart)
   - X-axis: Months
   - Y-axis: Number of courses created
   - Data: `creationTrend`

2. **Student Enrollment Distribution** (Bar Chart)
   - X-axis: Course titles
   - Y-axis: Number of students
   - Data: `enrollmentDistribution`

3. **Course Performance Comparison** (Horizontal Bar Chart)
   - X-axis: Students enrolled
   - Y-axis: Course titles
   - Data: `coursePerformance`

4. **Engagement Rate** (Gauge/Progress Circle)
   - Value: `engagementRate`
   - Color coding: Green (>70%), Yellow (40-70%), Red (<40%)

5. **Key Metrics Dashboard**
   - Total Courses Created (Big Number)
   - Total Students Reached (Big Number)
   - Average Students Per Course (Big Number)
   - Most/Least Popular Courses (Cards)

---

## 🎨 Frontend Implementation Example

### **React/JavaScript Example**

```javascript
const fetchUserAnalytics = async (userId) => {
  try {
    const response = await fetch(`/api/users/analytics/${userId}`, {
      method: 'GET',
      credentials: 'include', // Include cookies
    });
    
    const data = await response.json();
    
    if (data.success) {
      const { analytics } = data;
      
      // Render different dashboards based on role
      if (analytics.userRole === 'student') {
        renderStudentDashboard(analytics.studentAnalytics);
      } else if (analytics.userRole === 'teacher') {
        renderTeacherDashboard(analytics.teacherAnalytics);
      }
    }
  } catch (error) {
    console.error('Error fetching analytics:', error);
  }
};

// Example: Render student enrollment timeline
const renderEnrollmentTimeline = (timeline) => {
  // Using Chart.js or similar library
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: timeline.map(item => item.enrolledDate),
      datasets: [{
        label: 'Course Enrollments',
        data: timeline.map((_, index) => index + 1),
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1
      }]
    }
  });
};

// Example: Render instructor distribution pie chart
const renderInstructorDistribution = (distribution) => {
  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: distribution.map(item => item.instructor),
      datasets: [{
        data: distribution.map(item => item.coursesEnrolled),
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 206, 86, 0.8)',
        ]
      }]
    }
  });
};
```

---

## ⚠️ Error Responses

### **403 Forbidden** (Non-admin user):
```json
{
  "message": "Forbidden: Only administrators can access analytics"
}
```

### **404 Not Found** (User doesn't exist):
```json
{
  "message": "User not found"
}
```

### **400 Bad Request** (Missing user ID):
```json
{
  "message": "User ID is required"
}
```

### **500 Internal Server Error**:
```json
{
  "success": false,
  "message": "Error fetching user analytics",
  "error": "Error details"
}
```

---

## 🔒 Security & Logging

- ✅ **Admin-only access** - Only users with `role: "admin"` can access analytics
- ✅ **Audit logging** - All analytics requests are logged with admin email and target user
- ✅ **Input validation** - User ID is validated before processing
- ✅ **Error handling** - Comprehensive error messages for debugging

**Log Examples:**
```
INFO: Admin admin@example.com accessed analytics for user: student@example.com
WARN: Unauthorized analytics access attempt by user: student@example.com
ERROR: Error in getUserAnalytics: User not found
```

---

## 📝 Notes

- All date fields are in ISO 8601 format
- Account age is calculated in days
- Engagement rate formula: `(totalStudents / (courses * 100)) * 100`
- Timeline data is sorted chronologically
- Course performance is sorted by enrollment (highest first)
- Empty arrays are returned if no data is available (never null)

---

## 🚀 Future Enhancements

Potential additions to analytics:

- **Student Progress Tracking** - Completion rates, quiz scores
- **Time-based Analytics** - Active learning hours, session duration
- **Comparison Metrics** - Compare to platform averages
- **Predictive Analytics** - Course recommendations, dropout risk
- **Real-time Data** - Live enrollment updates
- **Export Functionality** - Download analytics as PDF/CSV
