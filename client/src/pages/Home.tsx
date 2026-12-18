import { color, motion } from 'framer-motion';
import { FallingPattern } from '@/components/ui/falling-pattern';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { FaSpotify, FaInstagram, FaYoutube, FaDropbox, FaTelegram } from 'react-icons/fa';


import { useState, useEffect } from 'react';
import { useSearchParams } from 'wouter';
import { Card,CardAction,CardContent,CardDescription,CardFooter,CardHeader,CardTitle } from '@/components/ui/card';
import { Tabs,TabsContent,TabsList,TabsTrigger } from '@radix-ui/react-tabs';
import { Avatar,AvatarImage,AvatarFallback } from '@radix-ui/react-avatar';
import { Link } from 'wouter';
import { VibeLoop } from '@/components/vibe/VibeLoop';


/**
 * Falling Pattern Landing Page - Hero Only
 * Design: Dark theme with neon green accent
 * 
 * Color Palette:
 * - Background: Pure black (#000000)
 * - Accent: Bright lime green (#00FF00)
 * - Text: White (#FFFFFF)
 * 
 * Typography:
 * - Display: Sora (700 weight)
 * - Body: Inter (400 weight)
 * 
 * Motion Philosophy:
 * - Entrance animations: fade + scale(0.95) over 200ms
 * - Hover states: scale(1.02) over 150ms
 * - Continuous falling pattern animation
 */

const SOCIALS = [
	{ name: 'STASH KIT (FREE DEMO)', url: 'https://drive.google.com/file/d/17JhaL4PxdTwiT1CCs_mw9qVhr5lyQBZM/view?usp=sharing', color: '#0088cc', icon: <FaDropbox/> },
	{ name: 'Spotify', url: 'https://open.spotify.com/artist/3XQcfKwJ2V7A953V4BbI0H', color: '#00FF00', icon: <FaSpotify /> },
	{ name: 'Youtube', url: 'https://www.youtube.com/@prod.nandooxz', color: '#fb2c36', icon: <FaYoutube /> },
	{ name: 'Instagram', url: 'https://www.instagram.com/prod.nandooxz/', color: '#f0f0f0', icon: <FaInstagram /> },
];

// const PRODUCTS = [
// 	{name: 'Stash Kit 2026', url: 'https://payhip.com/buy?link=nYZcL', price:'$9.00', cover:'https://payhip.com/cdn-cgi/image/format=auto/https://pe56d.s3.amazonaws.com/o_1jt6h9vms151c9631denkdl15od1f.jpg'},
// 	{name: 'June Loop Kit', url: 'https://payhip.com/buy?link=28lcX', price: '$0', cover: 'https://payhip.com/cdn-cgi/image/format=auto,width=120/https://pe56d.s3.amazonaws.com/o_1jrmcbfcr10b1eq1fnr13q61s3e1a.jpg'},
// 	{name: '1K Drum Kit', url: 'https://payhip.com/buy?link=KVS5a', price: '$0', cover: 'https://payhip.com/cdn-cgi/image/format=auto,width=120/https://pe56d.s3.amazonaws.com/o_1jpghhvho19slj6b1keup8r19991f.png'},
// ]

// const LICENSES = [
// 	{name: 'Premium License', url: 'https://payhip.com/b/Rnp8h', price: '$59.90'},
// 	{name : 'Unlimited License', url: 'https://payhip.com/b/3Q4EJ', price: '$89.90'},
// 	{name: 'Exclusive License', url: 'https://payhip.com/b/AcOQj', price: '$209.90'},
// ]

export default function Home() {
	const [searchParams, setSearchParams] = useSearchParams();
	const [tabFromQuery, setTabFromQuery] = useState<string | null>(searchParams.get('tab'));

	const [activeTab, setActiveTab] = useState('about');
	
	return (
		<div className="min-h-screen bg-black overflow-x-hidden select-none">
			{/* Hero Section with FallingPattern */}
			<section className="relative w-full min-h-screen flex items-center justify-center overflow-hidden py-4 sm:py-8">
				{/* Animated Background Pattern */}
				<div className="absolute inset-0 z-0">
					<FallingPattern
						color="#00FF00"
						backgroundColor="#000000"
						duration={150}
						blurIntensity="1.5em"
						density={1}
						className="h-full w-full [mask-image:radial-gradient(ellipse_at_center,transparent_0%,black_70%)]"
					/>
				</div>

				<div className="relative z-11 flex w-full max-w-[1100px] flex-col items-center gap-3 px-3 sm:gap-6 sm:px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-center lg:gap-10 lg:px-8">
				{/* nando vibing com o Bro (loop renderizado da cena do esquete) */}
				<motion.div
					className="w-full max-w-[500px] lg:max-w-none lg:flex-1"
					initial={{ opacity: 0, y: 30 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.8, delay: 0.5 }}
				>
					<VibeLoop className="h-[170px] w-full sm:h-[300px] lg:h-[560px]" />
				</motion.div>

				{/* Hero Content */}
				<motion.div
					className="relative text-center w-full max-w-[500px] min-w-[300px] lg:w-[460px] lg:flex-none"
					initial={{ opacity: 0, y: 30 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.8, delay: 0.3 }}
				>
					<Tabs value={tabFromQuery? tabFromQuery : activeTab} onValueChange={setActiveTab} className="w-full">
						<TabsList className='bg-black rounded-md p-1 border-[1px] border-[#00FF00]'>
							<TabsTrigger value="about" className='m-1 text-sm sm:m-2 sm:text-base' onClick={tabFromQuery ? () => setTabFromQuery("") : undefined}>Home</TabsTrigger>
							{/* <TabsTrigger value="shop" className='m-2' onClick={tabFromQuery ? () => setTabFromQuery("") : undefined}>Stash Kit</TabsTrigger> */}
						</TabsList>
						<div className='h-2 sm:h-4' />
						<TabsContent value="about">
							<Card className='gap-3 py-4 sm:gap-6 sm:py-6'>
								<CardHeader className='px-4 sm:px-6'>
									<CardTitle className='text-sm sm:text-base'>I'm nandooxz</CardTitle>
									<CardDescription className='text-xs sm:text-sm'>Producer / Beatmaker</CardDescription>
									<CardAction>
										<Avatar>
											<AvatarImage src="https://i.imgur.com/LTnGtl5.png" className='size-9 rounded-4xl sm:size-11'/>
											<AvatarFallback>CN</AvatarFallback>
										</Avatar>
									</CardAction>
								</CardHeader>
								<CardContent className='flex flex-col gap-1.5 px-4 sm:gap-2 sm:px-6'>
									<a href={'https://www.beatstars.com/prodnandooxz'} target={'_blank'}><Button className='w-full bg-red-700 hover:bg-red-950 border-red-700 border-[1px] h-10 px-4 text-xs sm:h-9 sm:p-6 sm:text-sm text-white'><svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 24 24" fill="#ffffff"><path fill="#fff" d="m17.217 11.996l-3.308 1.079v3.478l-2.052-2.818l-3.309 1.079l2.043-2.818l-2.043-2.819l3.31 1.08l2.05-2.819v3.487zm0 0v7.277H6.854V4.584h10.363zl4.585-1.49v-7.67L19.135 0H2.198v24h16.92l2.684-2.685v-7.83z"/></svg> BEATSTARS</Button></a>
									<a href={'https://kits.nandooxz.com'} target={'_blank'}><Button className='w-full hover:bg-purple-700 bg-black border-purple-700 border-[1px] h-10 px-4 text-xs sm:h-9 sm:p-6 sm:text-sm text-white'><img src="https://payhip.com/cdn-cgi/image/format=auto/https://pe56d.s3.amazonaws.com/o_1jt6h9vms151c9631denkdl15od1f.jpg" alt="Stash Kit Cover" className="w-[24px] rounded-md sm:w-[32px]"/> STASH KIT</Button></a>
									{SOCIALS.map((social) => (
											<a href={social.url} target={'_blank'}><Button style={{ color: social.color }} className='w-full bg-black hover:bg-black hover:border-[#00ff005d] border-transparent border-[1px] h-10 px-4 text-xs sm:h-9 sm:p-6 sm:text-sm'>{social.icon} {social.name}</Button></a>
										)
									)}
									{/* <Button onClick={() => {tabFromQuery ? setTabFromQuery("") : undefined; setActiveTab("shop");}} className='w-full bg-black hover:bg-black hover:border-[#00ff005d] border-transparent border-[1px] p-6 text-white'>Go to Shop <ArrowRight /></Button> */}
								</CardContent>
								<CardFooter className='px-4 sm:px-6'>
									<span className='text-xs text-gray-600 sm:text-sm'>&copy; {new Date().getFullYear()} nandooxz</span>
								</CardFooter>

							</Card>

						</TabsContent>
						
						{/* <TabsContent value="shop" className=''>
							<Card className='max-h-[500px] overflow-y-scroll p-3'>
								<CardHeader>
									<CardTitle>Products</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="grid grid-cols-1 gap-2 overflow-x-scroll">
										{PRODUCTS.map((product) => (
											<a href={product.url} target={'_blank'} key={product.name}>
												<div key={product.name} className="bg-black rounded-md p-4 font-mono border-[1px] border-black hover:border-[#00ff005d] transition-all duration-200 h-full">
													<img src={product.cover} alt={product.name} className="w-full rounded-md" />
													<p className="text-sm font-bold mt-2 w-fit">{product.name}</p>
													<p className="text-sm font-bold text-[#00ff00]">{product.price}</p>
												</div>
											</a>
										))}
									</div>

									<br/>

									{/* <h3 className="text-lg text-left font-bold">Licenses</h3> <br/>
									<div className="w-full grid grid-cols-3 gap-2 overflow-x-scroll">
										{LICENSES.map((license) => (
											<a href={license.url} target={'_blank'} key={license.name}>
												<div key={license.name} className="bg-black rounded-md p-4 font-mono border-[1px] border-black hover:border-[#00ff005d] transition-all duration-200 h-full">
													<img src={'https://payhip.com/cdn-cgi/image/format=auto,width=120/https://pe56d.s3.amazonaws.com/o_1jpdmh09mvdi1bdi1oka1hm6gao15.png'} alt={license.name} className="w-full rounded-md" />
													<p className="font-bold text-sm mt-2 w-full">{license.name}</p>
													<p className="text-sm font-bold text-[#00ff00]">{license.price}</p>
												</div>
											</a>
										))}
									</div> */}

									{/* <br />

								
									<br />
								</CardContent>
								<br/><br/>
								<CardFooter >
									<div className="flex flex-row gap-2 items-center">
										<Button onClick={() => {tabFromQuery ? setTabFromQuery("") : undefined; setActiveTab("about");}} className='bg-black hover:bg-black hover:border-[#00ff005d] border-transparent border-[1px] p-6 text-white w-[40%]'>Go Back <ArrowLeft /></Button>
										<span className='text-gray-600 text-[0.7em] text-right'>All payments are processed securely through Payhip.</span>
									</div>
								</CardFooter>
							</Card>
						</TabsContent> */}
					</Tabs>
					<div className='h-2 sm:h-4' />
					<Link href="/privacy-policy">
							<a className="text-gray-400 hover:text-lime-500 transition-colors text-xs sm:text-sm">
								Privacy Policy
							</a>
					</Link>
				</motion.div>
				</div>
			</section>
		</div>
	);
}
