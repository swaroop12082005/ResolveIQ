
def generate_recommendations(customer_data):
    recommendations = []

    if customer_data["failed_transactions"] >= 3:
        recommendations.append({
            "issue": "Repeated transaction failures",
            "action": "Investigate payment gateway and transaction logs",
            "priority": "HIGH"
        })

    if customer_data["login_failures"] >= 3:
        recommendations.append({
            "issue": "Repeated login failures",
            "action": "Review authentication service and account security",
            "priority": "HIGH"
        })

    if customer_data["support_contacts"] >= 2:
        recommendations.append({
            "issue": "Frequent support requests",
            "action": "Assign a support specialist to follow up",
            "priority": "MEDIUM"
        })

    if customer_data["negative_feedback"] >= 2:
        recommendations.append({
            "issue": "Negative customer feedback",
            "action": "Contact the customer and investigate dissatisfaction",
            "priority": "HIGH"
        })

    if not recommendations:
        recommendations.append({
            "issue": "No major issue detected",
            "action": "Continue monitoring customer activity",
            "priority": "LOW"
        })

    return {
        "total_recommendations": len(recommendations),
        "recommendations": recommendations
    }
