import streamlit as st
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime, timedelta
import requests
import json
import time

# Configuration
CONFIG = {
    'company_name': 'SmartBiz AI',
    'api_url': 'http://localhost:5000',
    'colors': {
        'primary': '#3B82F6',
        'secondary': '#10B981',
        'accent': '#F59E0B',
        'danger': '#EF4444'
    }
}

# Page config
st.set_page_config(
    page_title=f"{CONFIG['company_name']} - Analytics Dashboard",
    page_icon="📊",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS
st.markdown(f"""
<style>
    .main-header {{
        background: linear-gradient(90deg, {CONFIG['colors']['primary']}, {CONFIG['colors']['secondary']});
        padding: 1rem;
        border-radius: 10px;
        margin-bottom: 2rem;
    }}
    .metric-card {{
        background: white;
        padding: 1rem;
        border-radius: 8px;
        border-left: 4px solid {CONFIG['colors']['primary']};
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }}
    .ai-insight {{
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 1rem;
        border-radius: 8px;
        margin: 0.5rem 0;
    }}
</style>
""", unsafe_allow_html=True)

# Header
st.markdown(f"""
<div class="main-header">
    <h1 style="color: white; margin: 0;">🤖 {CONFIG['company_name']} Analytics</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 0;">Real-time Business Intelligence Dashboard</p>
</div>
""", unsafe_allow_html=True)

# Sidebar
st.sidebar.title("📊 Dashboard Controls")

# Dashboard type selector
dashboard_type = st.sidebar.selectbox(
    "Select Dashboard",
    ["Executive", "Sales", "Operations", "Analytics", "AI Insights"]
)

# Time range selector
time_range = st.sidebar.selectbox(
    "Time Range",
    ["Last 24 Hours", "Last 7 Days", "Last 30 Days", "Last 90 Days"]
)

# Auto-refresh toggle
auto_refresh = st.sidebar.checkbox("Auto Refresh (30s)", value=True)

# Refresh button
if st.sidebar.button("🔄 Refresh Now"):
    st.rerun()

# Mock data generation
@st.cache_data(ttl=30)
def get_dashboard_data():
    # Simulate API call
    return {
        'metrics': {
            'total_leads': 1247,
            'conversion_rate': 23.5,
            'avg_lead_score': 78.2,
            'response_time': 2.3,
            'revenue': 125000,
            'active_users': 89
        },
        'trends': pd.DataFrame({
            'date': pd.date_range(start='2024-01-01', periods=30, freq='D'),
            'leads': [20 + i + (i % 7) * 5 for i in range(30)],
            'conversions': [5 + i//3 + (i % 5) * 2 for i in range(30)],
            'revenue': [1000 + i * 100 + (i % 10) * 500 for i in range(30)]
        }),
        'ai_insights': [
            "Lead conversion rate increased 15% this week",
            "Peak activity detected between 2-4 PM",
            "High-value leads primarily from technology sector",
            "Response time optimization could improve conversion by 8%"
        ],
        'alerts': [
            {'level': 'High', 'message': 'Unusual spike in lead activity', 'time': '2 min ago'},
            {'level': 'Medium', 'message': 'Server response time elevated', 'time': '15 min ago'},
            {'level': 'Low', 'message': 'Daily backup completed', 'time': '1 hour ago'}
        ]
    }

# Get data
data = get_dashboard_data()

# Executive Dashboard
if dashboard_type == "Executive":
    # Key Metrics
    col1, col2, col3, col4 = st.columns(4)
    
    with col1:
        st.metric(
            "💰 Revenue",
            f"${data['metrics']['revenue']:,}",
            delta=f"+{12.5}%"
        )
    
    with col2:
        st.metric(
            "👥 Total Leads",
            data['metrics']['total_leads'],
            delta=f"+{8.2}%"
        )
    
    with col3:
        st.metric(
            "📈 Conversion Rate",
            f"{data['metrics']['conversion_rate']}%",
            delta=f"+{2.1}%"
        )
    
    with col4:
        st.metric(
            "⚡ Response Time",
            f"{data['metrics']['response_time']}h",
            delta=f"-{15.3}%"
        )
    
    # Charts
    col1, col2 = st.columns(2)
    
    with col1:
        st.subheader("📊 Revenue Trend")
        fig = px.line(
            data['trends'], 
            x='date', 
            y='revenue',
            color_discrete_sequence=[CONFIG['colors']['primary']]
        )
        fig.update_layout(showlegend=False)
        st.plotly_chart(fig, use_container_width=True)
    
    with col2:
        st.subheader("🎯 Lead Conversion Funnel")
        funnel_data = ['Visitors', 'Leads', 'Qualified', 'Converted']
        funnel_values = [5000, 1247, 456, 293]
        
        fig = go.Figure(go.Funnel(
            y=funnel_data,
            x=funnel_values,
            textinfo="value+percent initial"
        ))
        fig.update_traces(marker_color=CONFIG['colors']['secondary'])
        st.plotly_chart(fig, use_container_width=True)

# Sales Dashboard
elif dashboard_type == "Sales":
    st.subheader("🎯 Sales Performance")
    
    col1, col2, col3 = st.columns(3)
    
    with col1:
        # Lead Score Distribution
        scores = [65, 72, 85, 91, 78, 88, 76, 82, 95, 69]
        fig = px.histogram(
            x=scores, 
            nbins=10,
            title="Lead Score Distribution",
            color_discrete_sequence=[CONFIG['colors']['accent']]
        )
        st.plotly_chart(fig, use_container_width=True)
    
    with col2:
        # Conversion by Source
        sources = ['Website', 'Social Media', 'Email', 'Referral', 'Direct']
        conversions = [45, 23, 18, 12, 8]
        
        fig = px.pie(
            values=conversions,
            names=sources,
            title="Conversions by Source"
        )
        st.plotly_chart(fig, use_container_width=True)
    
    with col3:
        # Monthly Targets
        months = ['Jan', 'Feb', 'Mar', 'Apr', 'May']
        targets = [100, 120, 110, 130, 125]
        actual = [95, 125, 108, 135, 118]
        
        fig = go.Figure()
        fig.add_trace(go.Bar(name='Target', x=months, y=targets))
        fig.add_trace(go.Bar(name='Actual', x=months, y=actual))
        fig.update_layout(title="Monthly Performance vs Targets")
        st.plotly_chart(fig, use_container_width=True)

# Operations Dashboard
elif dashboard_type == "Operations":
    st.subheader("⚙️ System Operations")
    
    col1, col2 = st.columns(2)
    
    with col1:
        # System Health
        st.markdown("### 🏥 System Health")
        health_metrics = {
            'API Response Time': (245, 'ms', 'good'),
            'Database Connections': (8, '/10', 'good'),
            'Memory Usage': (67, '%', 'warning'),
            'CPU Usage': (23, '%', 'good'),
            'Disk Space': (89, '%', 'danger')
        }
        
        for metric, (value, unit, status) in health_metrics.items():
            color = {'good': '🟢', 'warning': '🟡', 'danger': '🔴'}[status]
            st.write(f"{color} **{metric}**: {value}{unit}")
    
    with col2:
        # Error Logs
        st.markdown("### 📋 Recent Logs")
        logs = [
            "✅ User authentication successful",
            "⚠️ High memory usage detected",
            "✅ Database backup completed",
            "❌ API timeout on external service",
            "✅ Lead processing completed"
        ]
        
        for log in logs:
            st.write(log)

# Analytics Dashboard
elif dashboard_type == "Analytics":
    st.subheader("📈 Advanced Analytics")
    
    # Predictive Analytics
    col1, col2 = st.columns(2)
    
    with col1:
        st.markdown("### 🔮 Predictive Insights")
        
        # Generate prediction data
        future_dates = pd.date_range(start=datetime.now(), periods=30, freq='D')
        predicted_leads = [25 + i + (i % 7) * 3 for i in range(30)]
        
        fig = px.line(
            x=future_dates,
            y=predicted_leads,
            title="Lead Generation Forecast (Next 30 Days)",
            color_discrete_sequence=[CONFIG['colors']['primary']]
        )
        fig.add_hline(y=30, line_dash="dash", annotation_text="Target")
        st.plotly_chart(fig, use_container_width=True)
    
    with col2:
        st.markdown("### 🎯 Correlation Analysis")
        
        # Correlation heatmap
        correlation_data = pd.DataFrame({
            'Lead Score': [0.85, 0.72, 0.91, 0.68],
            'Response Time': [-0.45, -0.38, -0.52, -0.41],
            'Conversion': [0.78, 0.65, 0.83, 0.59],
            'Revenue': [0.92, 0.78, 0.88, 0.74]
        }, index=['Email Open', 'Website Visit', 'Form Submit', 'Call Request'])
        
        fig = px.imshow(
            correlation_data,
            title="Feature Correlation Matrix",
            color_continuous_scale='RdBu'
        )
        st.plotly_chart(fig, use_container_width=True)

# AI Insights Dashboard
elif dashboard_type == "AI Insights":
    st.subheader("🤖 AI-Powered Insights")
    
    # AI Insights Cards
    st.markdown("### 💡 Latest AI Insights")
    for insight in data['ai_insights']:
        st.markdown(f"""
        <div class="ai-insight">
            <strong>🧠 AI Insight:</strong> {insight}
        </div>
        """, unsafe_allow_html=True)
    
    col1, col2 = st.columns(2)
    
    with col1:
        # Anomaly Detection
        st.markdown("### 🚨 Anomaly Detection")
        
        # Generate anomaly data
        normal_data = [20 + i + (i % 7) * 2 for i in range(25)]
        anomaly_points = [45, 52, 48]  # Anomalous values
        
        fig = go.Figure()
        fig.add_trace(go.Scatter(
            y=normal_data + anomaly_points,
            mode='lines+markers',
            name='Activity',
            line=dict(color=CONFIG['colors']['primary'])
        ))
        
        # Highlight anomalies
        fig.add_trace(go.Scatter(
            x=[25, 26, 27],
            y=anomaly_points,
            mode='markers',
            name='Anomalies',
            marker=dict(color=CONFIG['colors']['danger'], size=10)
        ))
        
        fig.update_layout(title="Activity with Anomaly Detection")
        st.plotly_chart(fig, use_container_width=True)
    
    with col2:
        # AI Recommendations
        st.markdown("### 🎯 AI Recommendations")
        recommendations = [
            "Increase follow-up frequency for leads scoring 80+",
            "Optimize email campaigns for 2-4 PM time slot",
            "Focus marketing efforts on technology sector",
            "Implement chatbot for faster response times",
            "A/B test landing page for mobile users"
        ]
        
        for i, rec in enumerate(recommendations, 1):
            st.write(f"**{i}.** {rec}")

# Real-time alerts sidebar
with st.sidebar:
    st.markdown("---")
    st.markdown("### 🚨 Live Alerts")
    
    for alert in data['alerts']:
        color = {'High': '🔴', 'Medium': '🟡', 'Low': '🟢'}[alert['level']]
        st.write(f"{color} **{alert['level']}**: {alert['message']}")
        st.caption(alert['time'])

# Auto-refresh
if auto_refresh:
    time.sleep(30)
    st.rerun()