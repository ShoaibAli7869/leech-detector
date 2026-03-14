import { STEPS } from "@/lib/constants";

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 relative"
    >
      {/* Background accent */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-accent/3 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16 reveal">
          <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-3">
            How It Works
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Three Steps to{" "}
            <span className="gradient-text">Financial Clarity</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            No sign-up forms. No bank connections. No data harvesting.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 relative">
          {/* Connector lines - desktop only */}
          <div className="hidden md:block absolute top-24 left-[calc(33.333%-20px)] w-[calc(33.333%+40px)] h-[1px] step-connector z-0" />
          <div className="hidden md:block absolute top-24 right-[calc(33.333%-20px)] w-[calc(33.333%+40px)] h-[1px] step-connector z-0" />

          {STEPS.map((step, index) => (
            <div
              key={step.number}
              className="relative z-10 flex flex-col items-center text-center reveal"
            >
              {/* Step Number */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/20 to-accent-orange/20 border border-accent/20 flex items-center justify-center text-2xl font-bold gradient-text mb-6">
                {step.number}
              </div>

              {/* Step Content */}
              <h3 className="text-xl font-semibold text-foreground mb-3">
                {step.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed max-w-xs">
                {step.description}
              </p>

              {/* Mobile connector */}
              {index < STEPS.length - 1 && (
                <div className="md:hidden w-[1px] h-12 bg-gradient-to-b from-accent/30 to-transparent mt-6" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
