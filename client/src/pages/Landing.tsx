import { Link } from "wouter";
import { ArrowRight, Building2, Camera, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-gray-900" />
              <span className="text-xl font-semibold text-gray-900">Envision</span>
            </div>
            <div className="flex items-center gap-6">
              <Link href="/onboarding">
                <span className="text-sm font-medium text-gray-600 hover:text-gray-900 cursor-pointer transition-colors">
                  Venue Onboarding
                </span>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <section className="py-12 sm:py-20 lg:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <div>
                <h1 className="text-4xl sm:text-5xl lg:text-5xl font-semibold text-gray-900 tracking-tight leading-tight">
                  AI-powered venue visualization
                </h1>
                <p className="mt-6 text-lg sm:text-xl text-gray-600 leading-relaxed">
                  Transform how couples envision their wedding day. Our AI design software helps venues showcase endless possibilities for their spaces.
                </p>
                <div className="mt-10 flex flex-col sm:flex-row gap-4">
                  <Link href="/onboarding">
                    <Button size="lg" className="w-full sm:w-auto gap-2">
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="lg:pl-8">
                <BeforeAfterSlider
                  beforeImage="/venue-before.jpg"
                  afterImage="/venue-after.jpg"
                  beforeLabel="Before"
                  afterLabel="After Envision"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6">
                <div className="w-12 h-12 rounded-lg bg-gray-900 flex items-center justify-center mb-4">
                  <Building2 className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Showcase Your Spaces
                </h3>
                <p className="text-gray-600">
                  Add your venue's unique spaces and let AI generate stunning visualizations for every setup.
                </p>
              </div>
              <div className="p-6">
                <div className="w-12 h-12 rounded-lg bg-gray-900 flex items-center justify-center mb-4">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  AI-Powered Design
                </h3>
                <p className="text-gray-600">
                  Generate custom designs that match each couple's vision and your venue's brand.
                </p>
              </div>
              <div className="p-6">
                <div className="w-12 h-12 rounded-lg bg-gray-900 flex items-center justify-center mb-4">
                  <Camera className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Personalized Experience
                </h3>
                <p className="text-gray-600">
                  Your branding, your colors, your style. Every visualization reflects your venue's identity.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm text-gray-500 text-center">
            Envision Setup - AI-powered wedding venue visualization
          </p>
        </div>
      </footer>
    </div>
  );
}
