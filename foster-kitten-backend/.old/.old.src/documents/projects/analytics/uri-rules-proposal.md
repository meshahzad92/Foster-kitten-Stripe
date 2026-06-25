# Proposed URI Notification Rules in Priority Order

Based on the URI data model and clinical importance, here are notification rules to consider, listed in priority order:

## 1. Emergency Symptoms Rule
**Priority: 300 (Critical)**
- **Purpose**: Identify life-threatening symptoms requiring immediate veterinary care
- **Trigger**: Any symptom with score 4 or breathing difficulty rated 3+
- **Example Alert**: "🚨 EMERGENCY: Bella has severe breathing difficulties. Seek immediate veterinary care."
- **Clinical Value**: Prevents delay in care for potentially fatal conditions

## 2. Veterinary Care Threshold Rule
**Priority: 290 (High)**
- **Purpose**: Alert when URI severity requires professional assessment
- **Trigger**: Highest severity score ≥ 2 (with age-adjusted thresholds for neonates)
- **Example Alert**: "⚠️ Veterinary care needed: Max's URI symptoms require vet evaluation within 1-2 days."
- **Clinical Value**: Ensures appropriate medical intervention timing

## 3. Young Age Risk Rule
**Priority: 280 (High)**
- **Purpose**: Highlight increased risk for very young kittens
- **Trigger**: Any URI symptoms in kittens under 4 weeks old
- **Example Alert**: "⚠️ High-risk age group: Whiskers is under 4 weeks old with URI symptoms. Monitor very closely."
- **Clinical Value**: Prevents underestimating severity in vulnerable neonates

## 4. Symptom Progression Rule
**Priority: 270 (High)**
- **Purpose**: Detect worsening trends in symptoms
- **Trigger**: Key symptoms increasing in severity over multiple entries
- **Example Alert**: "⚠️ Worsening symptoms: Oliver's breathing difficulties have increased from mild to moderate in 48 hours."
- **Clinical Value**: Identifies negative trends before they become emergencies

## 5. Treatment Response Rule
**Priority: 260 (Medium)**
- **Purpose**: Identify lack of improvement after appropriate time
- **Trigger**: No reduction in severity after expected improvement timeframe
- **Example Alert**: "⚠️ Delayed recovery: Luna's symptoms have not improved after 5 days. Consider veterinary reassessment."
- **Clinical Value**: Helps identify treatment failures or complications

## 6. Multiple System Involvement Rule
**Priority: 250 (Medium)**
- **Purpose**: Recognize when URI affects multiple physiological systems
- **Trigger**: Symptoms present across multiple categories (respiratory, ocular, appetite, lethargy)
- **Example Alert**: "⚠️ Systemic symptoms: Milo has symptoms affecting eyes, nose, and energy levels. Indicates more extensive infection."
- **Clinical Value**: Identifies more severe or complex infections

## 7. Dehydration Risk Rule
**Priority: 240 (Medium)**
- **Purpose**: Alert to potential dehydration risk
- **Trigger**: Combination of lethargy, appetite loss, and respiratory symptoms
- **Example Alert**: "⚠️ Dehydration risk: Leo's reduced appetite and lethargy may lead to dehydration. Check skin elasticity."
- **Clinical Value**: Prevents secondary complications from fluid imbalance

## 8. Monitoring Frequency Rule
**Priority: 230 (Medium)**
- **Purpose**: Ensure adequate symptom monitoring
- **Trigger**: No URI entries for >24 hours when active symptoms present
- **Example Alert**: "ℹ️ Monitoring needed: Daisy's URI symptoms haven't been assessed in 36 hours. Regular monitoring recommended."
- **Clinical Value**: Ensures timely detection of changes in condition

## 9. Recovery Milestone Rule
**Priority: 220 (Medium-Low)**
- **Purpose**: Track recovery progress
- **Trigger**: Significant improvement in symptoms or complete resolution
- **Example Alert**: "✓ Recovery milestone: Charlie's URI symptoms have improved to mild severity. Continue supportive care."
- **Clinical Value**: Provides positive reinforcement and confirms treatment efficacy

## 10. Age-Appropriate Recovery Rule
**Priority: 210 (Medium-Low)**
- **Purpose**: Adjust recovery expectations based on age
- **Trigger**: Recovery timeline deviating from age-adjusted expectations
- **Example Alert**: "ℹ️ Recovery note: As a 3-week-old kitten, Ruby may take 2-3 days longer to fully recover than older kittens."
- **Clinical Value**: Sets realistic expectations for different age groups

## 11. Ulcer Monitoring Rule
**Priority: 200 (Medium-Low)**
- **Purpose**: Special attention to corneal, oral, or nasal ulcers
- **Trigger**: Any ulcer symptom with score ≥ 2
- **Example Alert**: "⚠️ Ulcer alert: Jasper has moderate corneal ulcers that require careful monitoring for changes."
- **Clinical Value**: Provides specific guidance for symptoms requiring specialized care

## 12. Contagion Management Rule
**Priority: 190 (Low)**
- **Purpose**: Prevent spread to other kittens
- **Trigger**: Active URI symptoms in multi-kitten households
- **Example Alert**: "ℹ️ Contagion management: Cleo's active URI symptoms require isolation from other kittens for 7-10 days."
- **Clinical Value**: Helps prevent URI outbreaks in foster settings

## 13. Environmental Factors Rule
**Priority: 180 (Low)**
- **Purpose**: Suggest environmental improvements
- **Trigger**: Persistent respiratory symptoms with slow improvement
- **Example Alert**: "ℹ️ Environment tip: Consider using a humidifier near Rosie to help ease nasal congestion symptoms."
- **Clinical Value**: Provides supportive care recommendations to speed recovery

## 14. Preventive Monitoring Rule
**Priority: 170 (Low)**
- **Purpose**: Continue monitoring after apparent recovery
- **Trigger**: Recently recovered from URI (within 14 days)
- **Example Alert**: "ℹ️ Post-recovery monitoring: Continue observing Archie for URI symptom recurrence for another 5 days."
- **Clinical Value**: Detects relapses or incomplete recovery

These rules cover the essential clinical concerns for URI management while prioritizing alerts that require immediate action. The notifications are designed to be concise, actionable, and specific to each kitten's situation.