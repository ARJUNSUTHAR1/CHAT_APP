"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { Loader2, Phone, Lock, User, Mail } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Sign in form schema
const signInSchema = z.object({
  phone: z.string().min(10, "Please enter a valid phone number"),
  password: z.string().min(1, "Password is required"),
});

// Sign up form schema
const signUpSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email address").optional().or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(8, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type SignInFormData = z.infer<typeof signInSchema>;
type SignUpFormData = z.infer<typeof signUpSchema>;

export default function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);
  const [isSigningUp, setIsSigningUp] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>("signin");
  const error = searchParams.get("error");
  const userNotFound = searchParams.get("userNotFound");

  // Set active tab based on URL params
  useEffect(() => {
    if (userNotFound === "true") {
      setActiveTab("signup");
      toast({
        variant: "error",
        title: "User not found",
        description: "Please sign up to create an account.",
      });
    }
  }, [userNotFound]);

  // Display error messages from URL params
  useEffect(() => {
    if (error) {
      toast({
        variant: "error",
        title: "Authentication Error",
        description: error === "CredentialsSignin" 
          ? "Invalid phone number or password." 
          : "An error occurred during authentication.",
      });
    }
  }, [error]);

  // Sign In form
  const signInForm = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      phone: "",
      password: "",
    },
  });

  // Sign Up form
  const signUpForm = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const handleSignIn = async (data: SignInFormData) => {
    setIsSigningIn(true);

    try {
      const result = await signIn("credentials", {
        phone: data.phone,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        // Check if user not found
        if (result.error === "User not found") {
          toast({
            variant: "error",
            title: "User not found",
            description: "This phone number is not registered. Please sign up.",
          });
          setActiveTab("signup");
          signUpForm.setValue("phone", data.phone);
          return;
        }

        toast({
          variant: "error",
          title: "Error",
          description: "Invalid phone number or password.",
        });
        return;
      }

      toast({
        variant: "success",
        title: "Success",
        description: "You have successfully signed in.",
      });

      // Redirect to chats page
      router.push("/chats");
      router.refresh();
    } catch (error) {
      toast({
        variant: "error",
        title: "Error",
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignUp = async (data: SignUpFormData) => {
    setIsSigningUp(true);

    try {
      // Call the signup API
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: data.name,
          phone: data.phone,
          email: data.email || null,
          password: data.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        toast({
          variant: "error",
          title: "Error",
          description: result.error || "Failed to create account.",
        });
        return;
      }

      toast({
        variant: "success",
        title: "Account created",
        description: "Your account has been created successfully. Signing you in...",
      });

      // Auto sign in after successful signup
      const signInResult = await signIn("credentials", {
        phone: data.phone,
        password: data.password,
        redirect: false,
      });

      if (signInResult?.error) {
        toast({
          variant: "error",
          title: "Error",
          description: "Account created but failed to sign in. Please sign in manually.",
        });
        setActiveTab("signin");
        signInForm.setValue("phone", data.phone);
        return;
      }

      // Redirect to chats page
      router.push("/chats");
      router.refresh();
    } catch (error) {
      toast({
        variant: "error",
        title: "Error",
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setIsSigningUp(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div className="text-center mb-4">
        <h1 className="text-2xl font-bold text-primary">Welcome to Chat & Call</h1>
        <p className="text-gray-500 mt-2">Connect with friends through chat and video calls</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger 
            value="signin" 
            className="text-base font-medium transition-all hover:text-primary data-[state=active]:text-primary data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
          >
            Sign In
          </TabsTrigger>
          <TabsTrigger 
            value="signup" 
            className="text-base font-medium transition-all hover:text-primary data-[state=active]:text-primary data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
          >
            Sign Up
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="signin" className="animate-fade-in">
          <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-4">
            <div className="grid gap-2">
              <Input
                id="phone"
                placeholder="Phone Number"
                type="tel"
                autoCapitalize="none"
                autoComplete="tel"
                autoCorrect="off"
                disabled={isSigningIn}
                error={!!signInForm.formState.errors.phone}
                icon={<Phone className="h-4 w-4" />}
                className="text-black"
                {...signInForm.register("phone")}
              />
              {signInForm.formState.errors.phone && (
                <p className="text-sm text-red-500">{signInForm.formState.errors.phone.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Input
                id="password"
                placeholder="Password"
                type="password"
                autoCapitalize="none"
                autoComplete="current-password"
                autoCorrect="off"
                disabled={isSigningIn}
                error={!!signInForm.formState.errors.password}
                icon={<Lock className="h-4 w-4" />}
                className="text-black"
                {...signInForm.register("password")}
              />
              {signInForm.formState.errors.password && (
                <p className="text-sm text-red-500">{signInForm.formState.errors.password.message}</p>
              )}
            </div>
            
            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all" 
              disabled={isSigningIn}
            >
              {isSigningIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign In
            </Button>

            <div className="text-center">
              <p className="text-sm text-gray-500">
                Don't have an account?{" "}
                <button 
                  type="button" 
                  onClick={() => setActiveTab("signup")} 
                  className="text-primary hover:underline font-medium"
                >
                  Sign Up
                </button>
              </p>
            </div>
          </form>
        </TabsContent>
        
        <TabsContent value="signup" className="animate-fade-in">
          <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
            <div className="grid gap-2">
              <Input
                id="name"
                placeholder="Full Name"
                type="text"
                autoCapitalize="none"
                autoComplete="name"
                autoCorrect="off"
                disabled={isSigningUp}
                error={!!signUpForm.formState.errors.name}
                icon={<User className="h-4 w-4" />}
                className="text-black"
                {...signUpForm.register("name")}
              />
              {signUpForm.formState.errors.name && (
                <p className="text-sm text-red-500">{signUpForm.formState.errors.name.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Input
                id="signup-phone"
                placeholder="Phone Number"
                type="tel"
                autoCapitalize="none"
                autoComplete="tel"
                autoCorrect="off"
                disabled={isSigningUp}
                error={!!signUpForm.formState.errors.phone}
                icon={<Phone className="h-4 w-4" />}
                className="text-black"
                {...signUpForm.register("phone")}
              />
              {signUpForm.formState.errors.phone && (
                <p className="text-sm text-red-500">{signUpForm.formState.errors.phone.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Input
                id="email"
                placeholder="Email (optional)"
                type="email"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect="off"
                disabled={isSigningUp}
                error={!!signUpForm.formState.errors.email}
                icon={<Mail className="h-4 w-4" />}
                className="text-black"
                {...signUpForm.register("email")}
              />
              {signUpForm.formState.errors.email && (
                <p className="text-sm text-red-500">{signUpForm.formState.errors.email.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Input
                id="signup-password"
                placeholder="Password"
                type="password"
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect="off"
                disabled={isSigningUp}
                error={!!signUpForm.formState.errors.password}
                icon={<Lock className="h-4 w-4" />}
                className="text-black"
                {...signUpForm.register("password")}
              />
              {signUpForm.formState.errors.password && (
                <p className="text-sm text-red-500">{signUpForm.formState.errors.password.message}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Input
                id="confirm-password"
                placeholder="Confirm Password"
                type="password"
                autoCapitalize="none"
                autoComplete="new-password"
                autoCorrect="off"
                disabled={isSigningUp}
                error={!!signUpForm.formState.errors.confirmPassword}
                icon={<Lock className="h-4 w-4" />}
                className="text-black"
                {...signUpForm.register("confirmPassword")}
              />
              {signUpForm.formState.errors.confirmPassword && (
                <p className="text-sm text-red-500">{signUpForm.formState.errors.confirmPassword.message}</p>
              )}
            </div>
            
            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all" 
              disabled={isSigningUp}
            >
              {isSigningUp && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Account
            </Button>

            <div className="text-center">
              <p className="text-sm text-gray-500">
                Already have an account?{" "}
                <button 
                  type="button" 
                  onClick={() => setActiveTab("signin")} 
                  className="text-primary hover:underline font-medium"
                >
                  Sign In
                </button>
              </p>
            </div>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
} 