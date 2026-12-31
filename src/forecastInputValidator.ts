import { loadForecastDomainMappingConfig, loadForecastHorizonsConfig } from "./config.ts";
import { containsSecretValue } from "./secretSafety.ts";
import { isCalendarDate } from "./inputDates.ts";
import type { ForecastDomain, ForecastInput, ForecastInputValidationResult } from "./forecastInputTypes.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function validateChartEvidence(chart: unknown, profile: unknown, result?: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(chart) || typeof chart.chart_id !== "string" || !chart.chart_id.trim()) {
    return ["selected_chart.chart_id is required."];
  }
  if (!isRecord(profile) || profile.source_chart_id !== chart.chart_id) {
    errors.push("source_chart_id must match selected_chart.chart_id.");
  }
  if (isRecord(result)) {
    if (result.selected_chart_id !== undefined && result.selected_chart_id !== chart.chart_id) {
      errors.push("selected_chart_id must match selected_chart.chart_id.");
    }
    if (result.selected_chart_role !== undefined && result.selected_chart_role !== chart.chart_role) {
      errors.push("selected_chart_role must match selected_chart.chart_role.");
    }
    const metadata = isRecord(result.metadata) ? result.metadata : {};
    if (metadata.ai_used || metadata.ranking_modified_by_ai || metadata.context_box_used_for_rectification
      || result.ai_used_for_rectification || result.context_box_used_for_rectification) {
      errors.push("Rectification must exclude AI and context evidence.");
    }
  }
  return errors;
}

export function validateForecastInput(input: unknown): ForecastInputValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const horizonConfig = loadForecastHorizonsConfig();
  const domainConfig = loadForecastDomainMappingConfig();

  if (!isRecord(input)) {
    return { valid: false, errors: ["ForecastInput must be an object."], warnings };
  }

  for (const field of [
    "forecast_input_id",
    "schema_version",
    "current_date",
    "forecast_request",
    "selected_chart",
    "derivative_function",
    "initial_value",
    "rectification_summary",
    "data_provenance",
    "boundaries",
    "warnings"
  ]) {
    if (!(field in input)) errors.push(`Missing required field: ${field}`);
  }

  if (input.schema_version !== "forecast-input.v1") errors.push("schema_version must be forecast-input.v1.");
  if (!isCalendarDate(input.current_date)) {
    errors.push("current_date must be YYYY-MM-DD.");
  }
  errors.push(...validateChartEvidence(input.selected_chart, input.derivative_function, input.rectification_summary));
  if (!isRecord(input.rectification_summary) || typeof input.rectification_summary.selected_chart_id !== "string"
    || input.rectification_summary.ai_used_for_rectification !== false || input.rectification_summary.context_box_used_for_rectification !== false) {
    errors.push("rectification_summary must identify the chart and confirm the evidence boundaries.");
  }

  const forecastRequest = input.forecast_request;
  if (!isRecord(forecastRequest)) {
    errors.push("forecast_request must be an object.");
  } else {
    if (typeof forecastRequest.user_question !== "string" || forecastRequest.user_question.trim().length === 0) {
      errors.push("forecast_request.user_question is required.");
    }
    if (!horizonConfig.allowed_horizons.some((entry) => entry.id === forecastRequest.forecast_horizon)) {
      errors.push("forecast_request.forecast_horizon is invalid.");
    }
    if (!Array.isArray(forecastRequest.forecast_domains) || forecastRequest.forecast_domains.length === 0) {
      errors.push("forecast_request.forecast_domains must be a non-empty array.");
    } else {
      for (const domain of forecastRequest.forecast_domains) {
        if (!domainConfig.allowed_domains.includes(domain as ForecastDomain)) errors.push(`Invalid forecast domain: ${String(domain)}`);
      }
    }
  }

  const boundaries = input.boundaries;
  if (!isRecord(boundaries)) {
    errors.push("boundaries must be an object.");
  } else {
    const requiredBoundaries: Array<[string, boolean]> = [
      ["ai_used_to_build_forecast_input", false],
      ["ai_allowed_in_future_forecast", true],
      ["ranking_modified", false],
      ["rectification_modified", false],
      ["context_box_used_for_rectification", false],
      ["secrets_included", false]
    ];
    for (const [key, expected] of requiredBoundaries) {
      if (boundaries[key] !== expected) errors.push(`boundaries.${key} must be ${String(expected)}.`);
    }
  }

  if (containsSecretValue(input)) errors.push("ForecastInput must not include secrets or env contents.");
  if (!Array.isArray(input.data_provenance)) errors.push("data_provenance must be an array.");
  if (!Array.isArray(input.warnings)) errors.push("warnings must be an array.");

  return { valid: errors.length === 0, errors, warnings };
}
