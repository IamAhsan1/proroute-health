/** @vitest-environment jsdom */
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AboutPage } from '../pages/AboutPage';
import { ContactPage } from '../pages/ContactPage';
import { HowItWorksPage } from '../pages/HowItWorksPage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { TermsPage } from '../pages/TermsPage';
import { JoinAsDoctorPage } from '../pages/JoinAsDoctorPage';

describe('Public Trust Pages', () => {
  describe('AboutPage', () => {
    it('renders clinical pillars and credentialing pipeline', () => {
      render(
        <BrowserRouter>
          <AboutPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/Verified Doctors through/i)).toBeDefined();
      expect(screen.getByText(/100% Verified Practitioners/i)).toBeDefined();
      expect(screen.getByText(/Concurrency-Safe Booking/i)).toBeDefined();
      expect(screen.getByText(/Zero-Trust Record Enclave/i)).toBeDefined();
      expect(screen.getByText(/How We Verify Medical Specialists/i)).toBeDefined();
    });
  });

  describe('ContactPage', () => {
    it('renders emergency notice banner and contact cards', () => {
      render(
        <BrowserRouter>
          <ContactPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/Emergency Notice:/i)).toBeDefined();
      expect(screen.getByText(/Clinical & Patient Care/i)).toBeDefined();
      expect(screen.getByText(/Doctor Credentialing Desk/i)).toBeDefined();
      expect(screen.getByText('care@CuraLink.health')).toBeDefined();
    });

    it('submits contact inquiry and displays confirmation message', async () => {
      render(
        <BrowserRouter>
          <ContactPage />
        </BrowserRouter>
      );

      fireEvent.change(screen.getByPlaceholderText(/Sarah Khan/i), {
        target: { value: 'Ahmed Ali' },
      });
      fireEvent.change(screen.getByPlaceholderText(/you@domain.com/i), {
        target: { value: 'ahmed@example.com' },
      });
      fireEvent.change(screen.getByPlaceholderText(/Brief summary of inquiry/i), {
        target: { value: 'Question about appointment slot' },
      });
      fireEvent.change(screen.getByPlaceholderText(/Please provide details/i), {
        target: { value: 'Can I reschedule my appointment?' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Submit Inquiry/i }));

      await waitFor(() => {
        expect(screen.getByText(/Inquiry Submitted Successfully/i)).toBeDefined();
        expect(screen.getByText(/ahmed@example.com/i)).toBeDefined();
      });
    });
  });

  describe('HowItWorksPage', () => {
    it('renders patient and doctor step-by-step guides with tabs', () => {
      render(
        <BrowserRouter>
          <HowItWorksPage />
        </BrowserRouter>
      );

      // Default tab: Patients
      expect(screen.getByText(/Find Your Specialist/i)).toBeDefined();
      expect(screen.getByText(/Instant 15-Min Lock/i)).toBeDefined();

      // Switch to Doctors tab
      fireEvent.click(screen.getByRole('button', { name: /For Medical Doctors/i }));

      expect(screen.getByText(/Submit Credentials/i)).toBeDefined();
      expect(screen.getByText(/Registry Validation/i)).toBeDefined();
      expect(screen.getByText(/Set Availability Rules/i)).toBeDefined();
    });
  });

  describe('PrivacyPage', () => {
    it('renders healthcare confidentiality and zero-trust storage commitments', () => {
      render(
        <BrowserRouter>
          <PrivacyPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/Privacy Policy & Data Security/i)).toBeDefined();
      expect(screen.getByText(/Zero Data Selling/i)).toBeDefined();
      expect(screen.getByText(/Encrypted Cloud Storage/i)).toBeDefined();
      expect(screen.getByText(/Zero-Trust Authorization/i)).toBeDefined();
      expect(screen.getByText(/Your Rights as a Patient/i)).toBeDefined();
    });
  });

  describe('TermsPage', () => {
    it('renders telehealth consent and emergency medical disclaimer', () => {
      render(
        <BrowserRouter>
          <TermsPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/Terms of Service & Clinical Consent/i)).toBeDefined();
      expect(screen.getByText(/Important Emergency Disclaimer:/i)).toBeDefined();
      expect(screen.getByText(/Informed Consent for Telehealth Services/i)).toBeDefined();
      expect(screen.getByText(/Appointment Scheduling, 15-Minute Holds & Cancellation/i)).toBeDefined();
    });
  });

  describe('JoinAsDoctorPage', () => {
    it('renders physician benefits and 4-step onboarding roadmap', () => {
      render(
        <BrowserRouter>
          <JoinAsDoctorPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/Expand Your Medical Practice with/i)).toBeDefined();
      expect(screen.getByText(/Flexible Scheduling Engine/i)).toBeDefined();
      expect(screen.getByText(/Zero Double-Bookings/i)).toBeDefined();
      expect(screen.getByText(/Guaranteed Fee Payments/i)).toBeDefined();
      expect(screen.getByText(/From Application to First Consultation/i)).toBeDefined();
    });
  });
});
