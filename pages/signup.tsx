import { useState, type FormEvent } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client";
import { signupSchema } from "@/lib/validation";

type Form = { fname: string; lname: string; email: string; dob: string; password: string };
const FIELDS: { name: keyof Form; label: string; type: string; autoComplete: string }[] = [
  { name: "fname", label: "First name", type: "text", autoComplete: "given-name" },
  { name: "lname", label: "Last name", type: "text", autoComplete: "family-name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "dob", label: "Date of birth", type: "date", autoComplete: "bday" },
  { name: "password", label: "Password (10+ characters, letters and a number)", type: "password", autoComplete: "new-password" },
];

export default function SignUp() {
  const router = useRouter();
  const [form, setForm] = useState<Form>({ fname: "", lname: "", email: "", dob: "", password: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError("");
    // Same schema as the server, for instant feedback. The server still re-validates everything.
    const parsed = signupSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Partial<Record<keyof Form, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof Form;
        fieldErrors[key] ??= issue.message;
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await api("/api/auth/signup", "POST", form);
      router.push("/bikes");
    } catch (err) {
      setServerError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex justify-center py-12 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-bold">Create an account</h1>
          <p className="text-gray-500">You need an account to book a bike.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {FIELDS.map((f) => (
            <div key={f.name} className="space-y-1">
              <Label htmlFor={f.name}>{f.label}</Label>
              <Input id={f.name} name={f.name} type={f.type} autoComplete={f.autoComplete} value={form[f.name]}
                onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
              {errors[f.name] && <p className="text-sm text-red-600">{errors[f.name]}</p>}
            </div>
          ))}
          {serverError && <p role="alert" className="text-sm text-red-600">{serverError}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Creating…" : "Sign up"}</Button>
        </form>
        <p className="text-center text-sm">Already have an account? <Link className="underline" href="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
