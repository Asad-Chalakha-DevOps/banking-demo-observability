const { NodeSDK } = require("@opentelemetry/sdk-node");

const {
  getNodeAutoInstrumentations,
} = require("@opentelemetry/auto-instrumentations-node");

const {
  OTLPTraceExporter,
} = require("@opentelemetry/exporter-trace-otlp-http");

const {
  MySQL2Instrumentation,
} = require("@opentelemetry/instrumentation-mysql2");

const traceExporter = new OTLPTraceExporter({
  url: "http://otel-collector:4318/v1/traces",
});

const sdk = new NodeSDK({

  traceExporter,

  instrumentations: [

    getNodeAutoInstrumentations(),

    new MySQL2Instrumentation(),

  ],

});

sdk.start();

console.log("Tracing initialized");
