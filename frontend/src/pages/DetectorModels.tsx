import {
Card,
CardContent,
CardHeader,
CardTitle,
} from "@/components/ui/card";

import {
Cpu,
Brain,
Database,
Layers,
} from "lucide-react";

import { useModel } from "@/hooks/useModel";

type DetectorModel = {
  algorithm?: string;
  classes?: string;
  features?: string;
  accuracy?: number;
  name?: string;
  version?: string;
  framework?: string;
  dataset?: string;
  status?: string;
};

export default function DetectorModels(){

const {data,isLoading}=useModel() as {
  data?: DetectorModel;
  isLoading: boolean;
};

if(isLoading)
return <div className="p-6">Loading...</div>;

return(

<div className="space-y-6">

<h1 className="text-2xl font-bold">

Detector Models

</h1>

<div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">

<Card>

<CardHeader>

<CardTitle>

<Cpu className="inline mr-2"/>

Algorithm

</CardTitle>

</CardHeader>

<CardContent>

{data?.algorithm}

</CardContent>

</Card>

<Card>

<CardHeader>

<CardTitle>

<Brain className="inline mr-2"/>

Classes

</CardTitle>

</CardHeader>

<CardContent>

{data?.classes}

</CardContent>

</Card>

<Card>

<CardHeader>

<CardTitle>

<Layers className="inline mr-2"/>

Features

</CardTitle>

</CardHeader>

<CardContent>

{data?.features}

</CardContent>

</Card>

<Card>

<CardHeader>

<CardTitle>

<Database className="inline mr-2"/>

Accuracy

</CardTitle>

</CardHeader>

<CardContent>

{data?.accuracy} %

</CardContent>

</Card>

</div>

<Card>

<CardHeader>

<CardTitle>

Model Information

</CardTitle>

</CardHeader>

<CardContent className="space-y-3">

<p><strong>Name:</strong> {data?.name}</p>

<p><strong>Version:</strong> {data?.version}</p>

<p><strong>Framework:</strong> {data?.framework}</p>

<p><strong>Dataset:</strong> {data?.dataset}</p>

<p><strong>Status:</strong> {data?.status}</p>

</CardContent>

</Card>

</div>

);

}