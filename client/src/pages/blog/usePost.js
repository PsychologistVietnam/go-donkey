import {useState, useEffect} from "react" ;
import {fetchPost} from "./postApi" ;

export function usePost(slug) {
    const [post, setPost] = useState(null) ;
    const [loading, setLoading] = useState(true) ;
    const [error, setError] = useState(null) ;

    useEffect(() => {
        const controller = new AbortController() ;
        async function loadPost() {
            setLoading(true) ;
            setError(null) ;
            setPost(null) ;

            try {
                const result = await fetchPost(slug, controller.signal) ;

                if(!controller.signal.aborted) {
                    setPost(result) ;
                }
            } catch (error) {
                if(!controller.signal.aborted) {
                    setError(error.message) ;
                }
            } finally {
                if(!controller.signal.aborted) {
                    setLoading(false) ;
                }
            }
        }

        loadPost() ;
        
        return () => controller.abort() ;
    }, [slug]) ;

    return { post, loading, error };
}