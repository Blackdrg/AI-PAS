import streamlit as st
import requests
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from datetime import datetime
import os

# Backend URL - configurable via environment variable
BASE_URL = os.environ.get('BACKEND_URL', 'http://localhost:5000')

# Page config
st.set_page_config(page_title="AI-Powered Dashboard", page_icon="📊", layout="wide")

# Initialize session state
if 'token' not in st.session_state:
    st.session_state.token = None
if 'user' not in st.session_state:
    st.session_state.user = None

def login(email, password):
    """Login function to get JWT token"""
    try:
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": email,
            "password": password
        })
        if response.status_code == 200:
            data = response.json()
            st.session_state.token = data['token']
            st.session_state.user = data['user']
            return True, "Login successful!"
        else:
            return False, response.json().get('message', 'Login failed')
    except requests.exceptions.ConnectionError:
        return False, "Cannot connect to backend server. Please ensure it's running on port 5000."
    except Exception as e:
        return False, str(e)

def logout():
    """Logout function"""
    st.session_state.token = None
    st.session_state.user = None
    st.rerun()

def fetch_data(endpoint):
    """Fetch data from protected API endpoints"""
    if not st.session_state.token:
        return None

    headers = {"Authorization": f"Bearer {st.session_state.token}"}
    try:
        response = requests.get(f"{BASE_URL}/api/dashboard/{endpoint}", headers=headers)
        if response.status_code == 200:
            return response.json()
        else:
            st.error(f"Failed to fetch {endpoint}: {response.status_code}")
            return None
    except requests.exceptions.ConnectionError:
        st.error("Cannot connect to backend server. Please ensure it's running on port 5000.")
        return None
    except Exception as e:
        st.error(f"Error fetching {endpoint}: {str(e)}")
        return None

def display_kpis(kpis):
    """Display KPI cards"""
    if not kpis:
        return

    cols = st.columns(4)
    for i, kpi in enumerate(kpis):
        with cols[i % 4]:
            delta = kpi['change']
            delta_color = "normal" if delta.startswith('+') else "inverse"
            st.metric(
                label=kpi['title'],
                value=kpi['value'],
                delta=delta,
                delta_color=delta_color
            )

def display_charts(chart_data):
    """Display charts using Plotly"""
    if not chart_data:
        return

    # Conversations Line Chart
    st.subheader("Conversations Over Time")
    conv_df = pd.DataFrame(chart_data['conversations'])
    conv_df['date'] = pd.to_datetime(conv_df['date'])
    fig_conv = px.line(conv_df, x='date', y='count', title="Conversations Over Time")
    st.plotly_chart(fig_conv, use_container_width=True)

    # Leads Bar Chart
    st.subheader("Leads Generated")
    leads_df = pd.DataFrame(chart_data['leads'])
    leads_df['date'] = pd.to_datetime(leads_df['date'])
    fig_leads = px.bar(leads_df, x='date', y='count', title="Leads Generated")
    st.plotly_chart(fig_leads, use_container_width=True)

    # Automation Success Rate
    st.subheader("Automation Success Rate")
    auto_df = pd.DataFrame(chart_data['automation'])
    auto_df['date'] = pd.to_datetime(auto_df['date'])
    fig_auto = go.Figure()
    fig_auto.add_trace(go.Scatter(x=auto_df['date'], y=auto_df['success'], mode='lines', name='Success'))
    fig_auto.add_trace(go.Scatter(x=auto_df['date'], y=auto_df['total'], mode='lines', name='Total'))
    fig_auto.update_layout(title="Automation Success Rate", xaxis_title="Date", yaxis_title="Count")
    st.plotly_chart(fig_auto, use_container_width=True)

def display_activity_feed(activities):
    """Display activity feed"""
    if not activities:
        return

    st.subheader("Recent Activity")

    for activity in activities:
        timestamp = datetime.fromisoformat(activity['timestamp'].replace('Z', '+00:00'))
        st.write(f"**{activity['type'].title()}** - {activity['description']}")
        st.caption(f"By {activity['user']} • {timestamp.strftime('%Y-%m-%d %H:%M:%S')}")
        st.divider()

def display_ai_insights(insights_data):
    """Display AI insights"""
    if not insights_data:
        return

    st.subheader("AI Business Insights")
    insights = insights_data.get('insights', 'No insights available')
    st.text_area("Insights", value=insights, height=200, disabled=True)

    if st.button("Refresh Insights"):
        st.rerun()

def main():
    # Sidebar for logout
    if st.session_state.token:
        with st.sidebar:
            st.write(f"Logged in as: {st.session_state.user['name']}")
            if st.button("Logout"):
                logout()

    # Main content
    st.title("📊 AI-Powered Automation Dashboard")

    if not st.session_state.token:
        # Login form
        st.subheader("Login")
        email = st.text_input("Email")
        password = st.text_input("Password", type="password")

        if st.button("Login"):
            if email and password:
                success, message = login(email, password)
                if success:
                    st.success(message)
                    st.rerun()
                else:
                    st.error(message)
            else:
                st.error("Please enter email and password")
    else:
        # Dashboard content
        # Fetch all data
        with st.spinner("Loading dashboard data..."):
            kpis = fetch_data("kpis")
            chart_data = fetch_data("charts")
            activities = fetch_data("activities")
            insights = fetch_data("insights")

        # Display components
        display_kpis(kpis)
        display_charts(chart_data)
        col1, col2 = st.columns(2)
        with col1:
            display_activity_feed(activities)
        with col2:
            display_ai_insights(insights)

if __name__ == "__main__":
    main()
