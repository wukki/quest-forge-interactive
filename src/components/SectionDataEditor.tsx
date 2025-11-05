import {Loader2, Trash2, Upload} from "lucide-react";
import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import {Button} from "@/components/ui/button.tsx";
import {useState} from "react";
import {supabase} from "@/integrations/supabase/client.ts";
import {toast} from "sonner";

interface SectionDataEditorProps {
    editingSection: Section
    setEditingSection: (section: Section) => void;

}

const SectionDataEditor = ({editingSection, setEditingSection}: SectionDataEditorProps) => {
    const [uploadingImage, setUploadingImage] = useState(false);

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!event.target.files || event.target.files.length === 0) return;
        if (!editingSection) return;

        const file = event.target.files[0];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        setUploadingImage(true);

        try {
            const {error: uploadError} = await supabase.storage
                .from('section-images')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const {data: {publicUrl}} = supabase.storage
                .from('section-images')
                .getPublicUrl(filePath);

            setEditingSection({
                ...editingSection,
                image_url: publicUrl
            });

            toast.success("Kép feltöltve!");
        } catch (error) {
            console.error('Error uploading image:', error);
            toast.error("Hiba a kép feltöltésekor");
        } finally {
            setUploadingImage(false);
        }
    };

    const handleRemoveImage = () => {
        if (!editingSection) return;
        setEditingSection({
            ...editingSection,
            image_url: undefined
        });
    };

    return (<>
        <div>
            <Label htmlFor="section_number">Fejezet száma</Label>
            <Input
                id="section_number"
                type="number"
                value={editingSection.section_number}
                onChange={(e) => setEditingSection({
                    ...editingSection,
                    section_number: parseInt(e.target.value) || 1
                })}
            />
        </div>

        <div>
            <Label htmlFor="section_type">Fejezet típusa</Label>
            <Select
                value={editingSection.section_type}
                onValueChange={(value) => setEditingSection({
                    ...editingSection,
                    section_type: value as 'default' | 'harc' | 'halál' | 'győzelem'
                })}
            >
                <SelectTrigger id="section_type">
                    <SelectValue/>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="default">Alapértelmezett</SelectItem>
                    <SelectItem value="harc">Harc</SelectItem>
                    <SelectItem value="halál">Halál</SelectItem>
                    <SelectItem value="győzelem">Győzelem</SelectItem>
                </SelectContent>
            </Select>
        </div>

        <div>
            <Label htmlFor="text">Szöveg</Label>
            <Textarea
                id="text"
                value={editingSection.text}
                onChange={(e) => setEditingSection({
                    ...editingSection,
                    text: e.target.value
                })}
                placeholder="Fejezet szövege..."
                rows={10}
            />
        </div>

        <div>
            <Label htmlFor="section_image">Fejezet képe</Label>
            {editingSection.image_url ? (
                <div className="space-y-2">
                    <div
                        className="relative w-full aspect-video rounded-lg overflow-hidden border">
                        <img
                            src={editingSection.image_url}
                            alt="Fejezet kép"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRemoveImage}
                        className="w-full"
                    >
                        <Trash2 className="h-4 w-4 mr-2"/>
                        Kép eltávolítása
                    </Button>
                </div>
            ) : (
                <div className="space-y-2">
                    <div className="flex items-center justify-center w-full">
                        <label
                            htmlFor="section_image"
                            className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
                        >
                            <div
                                className="flex flex-col items-center justify-center pt-5 pb-6">
                                {uploadingImage ? (
                                    <Loader2
                                        className="h-8 w-8 animate-spin text-muted-foreground"/>
                                ) : (
                                    <>
                                        <Upload className="h-8 w-8 mb-2 text-muted-foreground"/>
                                        <p className="text-sm text-muted-foreground">
                                            Kattints a kép feltöltéséhez
                                        </p>
                                    </>
                                )}
                            </div>
                            <input
                                id="section_image"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageUpload}
                                disabled={uploadingImage}
                            />
                        </label>
                    </div>
                </div>
            )}
        </div>
    </>);
};

export default SectionDataEditor;
