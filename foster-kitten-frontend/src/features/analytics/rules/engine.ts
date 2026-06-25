/**
 * File: engine.ts
 * Path: src/features/analytics/rules
 */

// src/features/analytics/rules/engine.ts

import type { 
  Rule, 
  PatientMetrics, 
  RuleEvaluation, 
  RuleEngine,
  RuleSeverity
} from './types';

/**
 * Standard severity precedence
 * Used to consistently determine severity levels
 */
const SEVERITY_PRECEDENCE: Record<RuleSeverity, number> = {
  'error': 3,
  'warning': 2,
  'info': 1
};

export class NotificationRuleEngine implements RuleEngine {
  private rules: Map<string, Rule> = new Map();
  private debugMode = false;

  /**
   * Enables or disables debug logging
   */
  setDebugMode(enabled: boolean): void {
    this.debugMode = enabled;
  }

  /**
   * Register a new rule
   * Validates rule before registration
   */
  registerRule(rule: Rule): void {
    if (this.rules.has(rule.id)) {
      throw new Error(`Rule with ID ${rule.id} already exists`);
    }

    this.validateRule(rule);
    
    if (this.debugMode) {
      console.log('Registering rule:', {
        id: rule.id,
        name: rule.name,
        context: rule.context,
        priority: rule.priority
      });
    }
    
    this.rules.set(rule.id, rule);
  }

  /**
   * Validates rule structure and properties
   * Throws errors for invalid rules
   */
  private validateRule(rule: Rule): void {
    // Ensure required properties exist
    if (!rule.id || !rule.name || !rule.context || rule.priority === undefined) {
      throw new Error('Rule is missing required properties');
    }
    
    // Validate severity handling in evaluate function
    if (typeof rule.evaluate !== 'function') {
      throw new Error(`Rule ${rule.id} has invalid evaluate function`);
    }
  }

  /**
   * Evaluates all registered rules against provided metrics
   * Normalizes results and ensures consistent severity levels
   */
  evaluateRules(data: PatientMetrics): RuleEvaluation[] {
    if (this.debugMode) {
      
    }
    
    const results: RuleEvaluation[] = [];
    
    for (const [ruleId, rule] of this.rules.entries()) {
      try {
        if (this.debugMode) {
          
        }
        
        // Get rule evaluation result
        const result = rule.evaluate(data);
        
        // Skip non-triggered rules
        if (!result.triggered) continue;
        
        // Normalize result
        const normalizedResult = this.normalizeResult(result, rule);
        
        // Create complete evaluation
        const evaluation: RuleEvaluation = {
          ...normalizedResult,
          ruleId,
          context: rule.context
        };

        if (this.debugMode) {
          console.log('Rule triggered:', {
            ruleId,
            context: rule.context,
            severity: normalizedResult.severity,
            message: normalizedResult.message
          });
        }

        results.push(evaluation);
      } catch (error) {
        console.error(`Error evaluating rule ${ruleId}:`, error);
        
        // Create error result for failed rules
        results.push({
          ruleId,
          context: rule.context,
          triggered: true,
          severity: 'error',
          priority: rule.priority,
          message: `Error evaluating ${rule.name}: ${error instanceof Error ? error.message : 'Unknown error'}`
        });
      }
    }

    // Sort results by priority and severity
    const sortedResults = this.sortResults(results);

    if (this.debugMode) {
      console.log('Rule evaluation complete:', {
        totalRules: this.rules.size,
        triggeredRules: results.length,
        results: sortedResults.map(r => ({
          ruleId: r.ruleId,
          severity: r.severity,
          priority: r.priority
        }))
      });
    }

    return sortedResults;
  }

  /**
   * Normalizes rule result to ensure consistent format
   */
  private normalizeResult(result: any, rule: Rule) {
    // Ensure severity is valid
    if (!result.severity || !SEVERITY_PRECEDENCE[result.severity]) {
      result.severity = 'info';
    }
    
    // Ensure message exists if triggered
    if (result.triggered && !result.message) {
      result.message = `${rule.name} rule triggered`;
    }
    
    // Ensure priority is set
    if (result.priority === undefined) {
      result.priority = rule.priority;
    }
    
    return result;
  }

  /**
   * Sorts results by priority and severity
   */
  private sortResults(results: RuleEvaluation[]): RuleEvaluation[] {
    return results.sort((a, b) => {
      // Sort by priority first (higher priority first)
      if (a.priority !== b.priority) {
        return b.priority - a.priority;
      }
      
      // Then by severity (higher severity first)
      return SEVERITY_PRECEDENCE[b.severity] - SEVERITY_PRECEDENCE[a.severity];
    });
  }

  /**
   * Get registered rules (for debugging)
   */
  getRules(): Array<{ id: string; name: string; context: string }> {
    return Array.from(this.rules.entries()).map(([id, rule]) => ({
      id,
      name: rule.name,
      context: rule.context
    }));
  }

  /**
   * Clear all registered rules
   */
  clearRules(): void {
    this.rules.clear();
  }
}

/**
 * Factory function to create a rule engine instance
 */
export const createRuleEngine = (): RuleEngine => new NotificationRuleEngine();