import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAllPhoneNumber } from '@/utils/api/phoneNumberAPI.js';
import { getOutbondCall } from '@/utils/api/callAPI.js';
import { toast } from 'sonner';
import { Phone, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export default function PlaceOutbondCall({ onClose, activeAssistantId }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneNumberId, setPhoneNumberId] = useState('');
  const [numbers, setNumbers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [variableFields, setVariableFields] = useState({});
  const [variables, setVariables] = useState([]);
  const assistantDetails = useSelector((state) => state.assistantsApp.activeDetail.details);
  const firstMessage = assistantDetails?.firstMessage || '';
  const promptMessage = assistantDetails?.model?.messages?.[0]?.content || '';

    useEffect(() => {
      getAllPhoneNumber()
        .then((data) => {
          if (data?.phoneNumbers?.length > 0) {
            setNumbers(data.phoneNumbers);
            setPhoneNumberId(data.phoneNumbers[0].id);
          }
        })
        .catch(() => toast.error('Failed to fetch phone numbers'));
    }, []); 

  // useEffect(() => {
  //   // For now, use static number
  //   setNumbers([
  //     {
  //       id: '59090934-7b8b-45d6-9565-88a9cb6646fb',
  //       did: '+91-8071999799',
  //     }
  //   ]);
  //   setPhoneNumberId('59090934-7b8b-45d6-9565-88a9cb6646fb');
  // }, []);
  const extractVariables = (text) => {
    const matches = text.match(/{{\s*([\w\d_]+)\s*}}/g) || [];
    return matches.map((match) => match.replace(/{{\s*|\s*}}/g, ''));
  };
  useEffect(() => {
    const varsInFirst = extractVariables(firstMessage);
    const varsInPrompt = extractVariables(promptMessage);
    const uniqueVars = [...new Set([...varsInFirst, ...varsInPrompt])];
    setVariables(uniqueVars);

    // Initialize variable fields
    setVariableFields((prev) => {
      const updated = { ...prev };
      uniqueVars.forEach((key) => {
        if (!(key in updated)) {
          updated[key] = '';
        }
      });
      return updated;
    });
  }, [firstMessage, promptMessage]);

  const handlePlaceCall = async () => {
    if (!phoneNumber || !phoneNumberId) {
      toast.error('Please enter a valid phone number and select a calling number.');
      return;
    }

    if (!/^\d{10}$/.test(phoneNumber)) {
      toast.error('Please enter a valid 10-digit phone number.');
      return;
    }

    for (const key of variables) {
      if (!variableFields[key]?.trim()) {
        toast.error(`Please fill the "${key}" field.`);
        return;
      }
    }

    const payload = {
      assistantId: activeAssistantId,
      assistantOverrides: {
        variableValues: variableFields,
      },
      phoneNumberId,
      customer: {
        number: `+91${phoneNumber}`,
      },
    };

    try {
      setIsLoading(true);
      const response = await getOutbondCall(payload);
      toast.success(response?.messages || 'Call placed successfully');
      onClose();
    } catch (err) {
      console.error('Call failed:', err);
      toast.error(err?.message || 'Failed to place call. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!phoneNumber.trim()) {
        toast.error('Please enter a phone number');
        return;
      }

      if (!/^\d{10}$/.test(phoneNumber.trim())) {
        toast.error('Please enter a valid 10-digit phone number');
        return;
      }

      // Go directly to step 2 (caller ID selection)
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!phoneNumberId) {
        toast.error('Please select a calling number');
        return;
      }
      handlePlaceCall();
    }
  };



  const handlePhoneNumberInput = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      setPhoneNumber(value);
    }
  };


  const handleClose = () => {
    setStep(1);
    setPhoneNumber('');
    onClose();
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    }
  };

  const totalSteps = 2;

  const getStepTitle = () => {
    switch (step) {
      case 1: return 'Enter Phone Number';
      case 2: return 'Select Caller ID';
      default: return 'Place Outbound Call';
    }
  };
  

  const isProcessing = isLoading;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Place Outbound Call
          </DialogTitle>
          <DialogDescription>
            {getStepTitle()} • Step {step} of {totalSteps}
          </DialogDescription>
        </DialogHeader>
        {/* Progress Bar */}
        <div className="mb-6">
          <Progress value={(step / totalSteps) * 100} className="h-2" />
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Step 1: Phone number input */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Enter Phone Number</Label>
                <p className="text-sm text-muted-foreground">
                  Enter a 10-digit phone number (e.g., 8102856**8)
                </p>
              </div>
              <div className="flex gap-2">
                <div className="flex items-center px-3 py-2 bg-muted border border-input rounded-md text-sm font-medium">
                  +91
                </div>
                <Input
                  id="phone"
                  type="text"
                  value={phoneNumber}
                  onChange={handlePhoneNumberInput}
                  placeholder="Enter 10-digit number"
                  className="flex-1"
                />
              </div>

              {/* Dynamic Variable Fields */}
              {variables.length > 0 && (
                <div className="space-y-4">
                  <Label>Fill in template variables:</Label>
                  {variables.map((key) => (
                    <div key={`var-${key}`} className="space-y-2">
                      <Input
                        type="text"
                        placeholder={`Enter ${key}`}
                        value={variableFields[key]}
                        onChange={(e) =>
                          setVariableFields({ ...variableFields, [key]: e.target.value })
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}


          {/* Step 2: Number selector */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="caller-id">Select Caller ID</Label>
                <p className="text-sm text-muted-foreground">
                  Choose the number that will appear as the caller ID
                </p>
              </div>
              <div className="relative">
                <select
                  id="caller-id"
                  value={phoneNumberId}
                  onChange={(e) => setPhoneNumberId(e.target.value)}
                  className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm focus:ring-2 focus:ring-ring focus:border-ring outline-none appearance-none cursor-pointer"
                >
                  {numbers.length > 0 ? (
                    numbers.map((val, index) => (
                      <option key={index} value={val.id}>
                        {val.did}
                      </option>
                    ))
                  ) : (
                    <option disabled>No numbers available</option>
                  )}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none text-muted-foreground">
                  📱
                </div>
              </div>

              <p className="text-xs text-muted-foreground mt-4">
                Need more numbers? You can request phone numbers to start making calls from your custom numbers.
              </p>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="flex justify-between items-center gap-3 pt-4 border-t">
          {step > 1 ? (
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={isProcessing}
            >
              Back
            </Button>
          ) : (
            <div />
          )}

          <Button
            onClick={handleNextStep}
            disabled={isProcessing}
            className="min-w-[120px]"
          >
            {isProcessing ? (
              <>
                <span className="spinner" />
                {isLoading ? 'Placing...' : 'Processing...'}
              </>
            ) : (
              step === 2 ? 'Place Call' : 'Next'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}