import {useState, useEffect} from "react" ;
import {fetchPost} from "./postApi" ;
import { useSiteLanguage } from "../../routing/useSiteCopy";
import { localizePost } from "./localizePost";

export function usePost(slug) {
    const language = useSiteLanguage();
    const [result, setResult] = useState({ slug: null, post: null, error: null });

    useEffect(() => {
        const controller = new AbortController() ;
        async function loadPost() {
            try {
                const post = await fetchPost(slug, controller.signal) ;

                if(!controller.signal.aborted) {
                    setResult({ slug, post, error: null });
                }
            } catch (error) {
                if(!controller.signal.aborted) {
                    setResult({ slug, post: null, error: error.message });
                }
            }
        }

        loadPost() ;
        
        return () => controller.abort() ;
    }, [slug]) ;

    // Slug mới phải vào loading ngay trong render, không đợi useEffect xóa bài cũ.
    const loading = result.slug !== slug;
    return { post: loading ? null : localizePost(result.post, language), loading, error: loading ? null : result.error };
}
