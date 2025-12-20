import { Link } from "wouter";
import { ArrowRight, Sparkles, Eye, Image, Clock, Building2, MessageSquare, Zap, Users, FileText, TrendingUp } from "lucide-react";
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
                  Close more bookings with instant venue visualization
                </h1>
                <p className="mt-6 text-lg sm:text-xl text-gray-600 leading-relaxed">
                  Help clients see exactly how their event will look—in your actual space. Generate photo-realistic setups in seconds.
                </p>
                <div className="mt-10 flex flex-col sm:flex-row gap-4">
                  <Link href="/onboarding">
                    <Button size="lg" className="w-full sm:w-auto gap-2">
                      Get Early Access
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
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-semibold text-gray-900">
                Empty rooms don't sell themselves
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 bg-white rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center mb-4">
                  <Eye className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  The Imagination Gap
                </h3>
                <p className="text-gray-600">
                  Clients can't picture their event staring at an empty ballroom or a flat floorplan.
                </p>
              </div>
              <div className="p-6 bg-white rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center mb-4">
                  <Image className="h-6 w-6 text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  The Pinterest Trap
                </h3>
                <p className="text-gray-600">
                  Inspiration photos set expectations you can't deliver—and don't showcase what makes your space special.
                </p>
              </div>
              <div className="p-6 bg-white rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-yellow-100 flex items-center justify-center mb-4">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  The Momentum Killer
                </h3>
                <p className="text-gray-600">
                  Every back-and-forth email and "let me think about it" is another chance to lose the booking.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-semibold text-gray-900">
                How Envision Works
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center mb-6 mx-auto">
                  <Building2 className="h-8 w-8 text-white" />
                </div>
                <div className="text-sm font-medium text-gray-500 mb-2">Step 1</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Select Your Space
                </h3>
                <p className="text-gray-600">
                  Choose your ballroom, terrace, or lobby from your venue profile.
                </p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center mb-6 mx-auto">
                  <MessageSquare className="h-8 w-8 text-white" />
                </div>
                <div className="text-sm font-medium text-gray-500 mb-2">Step 2</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Describe the Vision
                </h3>
                <p className="text-gray-600">
                  Type a prompt or upload an inspo board. "Corporate gala, moody lighting, long banquet tables"—whatever they want.
                </p>
              </div>
              <div className="text-center p-6">
                <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center mb-6 mx-auto">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <div className="text-sm font-medium text-gray-500 mb-2">Step 3</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Close the Deal
                </h3>
                <p className="text-gray-600">
                  In seconds, watch their face change when they see their event in your room.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-semibold text-gray-900">
                Built for the Modern Venue Sales Team
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 bg-white rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Site Visits
                </h3>
                <p className="text-gray-600">
                  Pull out the iPad mid-tour. Watch "maybe" turn into "when can we sign?"
                </p>
              </div>
              <div className="p-6 bg-white rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center mb-4">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  RFP Responses
                </h3>
                <p className="text-gray-600">
                  Reply to inquiries with their event visualized—not another PDF they'll forget.
                </p>
              </div>
              <div className="p-6 bg-white rounded-xl">
                <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Upselling
                </h3>
                <p className="text-gray-600">
                  Make the upgraded lighting package a no-brainer when they see the difference.
                </p>
              </div>
            </div>
            <div className="mt-12 p-8 bg-white rounded-xl border border-gray-200">
              <div className="flex items-start gap-4">
                <div className="text-4xl text-gray-300">"</div>
                <div>
                  <p className="text-lg text-gray-700 italic mb-4">
                    We used to lose clients who 'just couldn't picture it.' Now they're signing on the first visit.
                  </p>
                  <p className="text-sm text-gray-500">— Early Access Partner</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-semibold text-gray-900 mb-6">
              Your venue. Not a hallucination.
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 leading-relaxed">
              Generic AI tools invent rooms that don't exist. Envision keeps your walls, windows, and architecture exactly as they are—only the décor and layout change. Clients see your space, not a fantasy.
            </p>
          </div>
        </section>

        <section className="py-20 bg-gray-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-semibold text-white mb-6">
              Stop losing clients to "we need to think about it."
            </h2>
            <div className="mt-8">
              <Link href="/onboarding">
                <Button size="lg" variant="secondary" className="gap-2">
                  Get Early Access
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-500">Envision</span>
            </div>
            <div className="flex items-center gap-6">
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                LinkedIn
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                Contact
              </a>
              <a href="#" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                Login
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
