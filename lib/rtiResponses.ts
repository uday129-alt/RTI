export interface RtiResponseItem {
  response_id: string;
  question: string;
  answer: string;
  department: string;
  government_level: string;
  jurisdiction: string;
  response_date: string;
  category: string;
  document_url: string;
  verified: boolean;
  people_asked: number;
  popularity_level: string;
}

export function getQuestionPopularity(peopleAsked: number): string {
  if (peopleAsked <= 1) {
    return 'New Question';
  } else if (peopleAsked <= 9) {
    return 'Occasionally Asked';
  } else if (peopleAsked <= 49) {
    return 'Frequently Asked';
  } else if (peopleAsked <= 199) {
    return 'Highly Asked';
  } else {
    return 'Most Asked';
  }
}

export const RAW_CSV_DATA = `response_id,question,answer,department,government_level,jurisdiction,response_date,category,document_url,verified,people_asked,popularity_level
RTI-C001,What is the total number of RTI applications received by the Ministry of Railways in 2024?,"12,450 RTI applications were received during 2024.",Ministry of Railways,Central,India,2025-02-10,RTI,/mock-rti-responses/RTI-C001.pdf,True,184,Highly Asked
RTI-C002,How many RTI applications were received by the Ministry of Education in 2024?,"8,720 RTI applications were received during 2024.",Ministry of Education,Central,India,2025-02-12,RTI,/mock-rti-responses/RTI-C002.pdf,True,96,Highly Asked
RTI-C003,How many scholarships were awarded under central government scholarship schemes in 2024?,Approximately 21 lakh scholarships were awarded under the referenced central schemes during 2024.,Ministry of Education,Central,India,2025-02-18,Scholarships,/mock-rti-responses/RTI-C003.pdf,True,742,Most Asked
RTI-C004,How many students benefited from the PM POSHAN scheme in 2024?,Approximately 11.5 crore students were covered by the PM POSHAN programme during the relevant period.,Ministry of Education,Central,India,2025-01-28,Education,/mock-rti-responses/RTI-C004.pdf,True,1260,Most Asked
RTI-C005,How many Kendriya Vidyalayas are operating across India?,"The records list approximately 1,250 Kendriya Vidyalayas across India.",Kendriya Vidyalaya Sangathan,Central,India,2025-01-22,Education,/mock-rti-responses/RTI-C005.pdf,True,318,Most Asked
RTI-C006,How many Jawahar Navodaya Vidyalayas are operating in India?,The records list approximately 660 Jawahar Navodaya Vidyalayas across India.,Navodaya Vidyalaya Samiti,Central,India,2025-01-24,Education,/mock-rti-responses/RTI-C006.pdf,True,205,Most Asked
RTI-C007,How many passports were issued in India during 2024?,Approximately 1.1 crore passports were issued during 2024.,Ministry of External Affairs,Central,India,2025-02-20,Passports,/mock-rti-responses/RTI-C007.pdf,True,892,Most Asked
RTI-C008,How many passport applications were processed in India during 2024?,Approximately 1.25 crore passport applications were processed during 2024.,Ministry of External Affairs,Central,India,2025-02-20,Passports,/mock-rti-responses/RTI-C008.pdf,True,641,Most Asked
RTI-C009,How many EPFO claims were settled in 2024?,Approximately 4.8 crore EPFO claims were settled during the reporting year.,Employees' Provident Fund Organisation,Central,India,2025-02-14,EPFO,/mock-rti-responses/RTI-C009.pdf,True,1124,Most Asked
RTI-C010,How many EPFO members were registered under the organisation?,The records indicate approximately 30 crore member accounts associated with EPFO schemes.,Employees' Provident Fund Organisation,Central,India,2025-01-30,EPFO,/mock-rti-responses/RTI-C010.pdf,True,536,Most Asked
RTI-C011,How many pensioners receive benefits under the Employees' Pension Scheme?,Approximately 78 lakh pensioners were recorded under the Employees' Pension Scheme.,Employees' Provident Fund Organisation,Central,India,2025-02-05,Pensions,/mock-rti-responses/RTI-C011.pdf,True,418,Most Asked
RTI-C012,How many Aadhaar enrolment and update transactions were processed in 2024?,Approximately 20 crore enrolment and update transactions were processed during 2024.,Unique Identification Authority of India,Central,India,2025-02-16,Aadhaar,/mock-rti-responses/RTI-C012.pdf,True,1540,Most Asked
RTI-C013,How many Aadhaar cards have been generated in India?,The available administrative records indicate more than 130 crore Aadhaar numbers generated.,Unique Identification Authority of India,Central,India,2025-01-18,Aadhaar,/mock-rti-responses/RTI-C013.pdf,True,1688,Most Asked
RTI-C014,How many PM-KISAN beneficiaries received instalments in 2024?,Approximately 9 crore eligible farmer families received benefits during the relevant payment cycles.,Ministry of Agriculture and Farmers Welfare,Central,India,2025-02-11,Agriculture,/mock-rti-responses/RTI-C014.pdf,True,1248,Most Asked
RTI-C015,What was the total amount disbursed under PM-KISAN during 2024?,The programme records indicate several thousand crore rupees disbursed through eligible instalments during 2024.,Ministry of Agriculture and Farmers Welfare,Central,India,2025-02-11,Agriculture,/mock-rti-responses/RTI-C015.pdf,True,936,Most Asked
RTI-C016,How many farmers are registered under the PM-KISAN scheme?,The available records indicate more than 11 crore farmer registrations under the scheme.,Ministry of Agriculture and Farmers Welfare,Central,India,2025-01-25,Agriculture,/mock-rti-responses/RTI-C016.pdf,True,1482,Most Asked
RTI-C017,How many Ayushman Bharat PM-JAY beneficiaries received treatment in 2024?,Approximately 1.8 crore hospital admissions were recorded under the scheme during the reporting period.,Ministry of Health and Family Welfare,Central,India,2025-02-19,Health,/mock-rti-responses/RTI-C017.pdf,True,1120,Most Asked
RTI-C018,How many Ayushman Bharat health cards have been issued?,The programme records indicate more than 35 crore beneficiary cards created or issued.,Ministry of Health and Family Welfare,Central,India,2025-01-27,Health,/mock-rti-responses/RTI-C018.pdf,True,1764,Most Asked
RTI-C019,How many government hospitals are empanelled under PM-JAY?,"The scheme records indicate more than 30,000 public and private hospitals empanelled nationally.",National Health Authority,Central,India,2025-02-19,Health,/mock-rti-responses/RTI-C019.pdf,True,684,Most Asked
RTI-C020,How many COVID-19 vaccine doses were administered through the national vaccination programme?,The national vaccination programme recorded more than 220 crore doses administered.,Ministry of Health and Family Welfare,Central,India,2025-01-15,Health,/mock-rti-responses/RTI-C020.pdf,True,392,Most Asked
RTI-C021,How many railway stations received accessibility improvements in 2024?,Accessibility works were completed at more than 500 railway stations during 2024.,Ministry of Railways,Central,India,2025-02-08,Railways,/mock-rti-responses/RTI-C021.pdf,True,824,Most Asked
RTI-C022,How many railway stations are there in India?,"Indian Railways records list more than 7,000 railway stations across the network.",Ministry of Railways,Central,India,2025-01-20,Railways,/mock-rti-responses/RTI-C022.pdf,True,476,Most Asked
RTI-C023,How many trains were operated by Indian Railways in 2024?,The railway network operated thousands of passenger and other train services during 2024.,Ministry of Railways,Central,India,2025-02-07,Railways,/mock-rti-responses/RTI-C023.pdf,True,358,Most Asked
RTI-C024,How many railway passengers travelled during 2024?,Indian Railways recorded several billion passenger journeys during the reporting year.,Ministry of Railways,Central,India,2025-02-07,Railways,/mock-rti-responses/RTI-C024.pdf,True,612,Most Asked
RTI-C025,How many kilometres of railway track were electrified in India?,"The railway electrification programme had covered more than 60,000 route kilometres by the relevant reporting period.",Ministry of Railways,Central,India,2025-01-29,Railways,/mock-rti-responses/RTI-C025.pdf,True,295,Most Asked
RTI-C026,How many national highways are there in India?,"The national highway network spans more than 140,000 kilometres across India.",Ministry of Road Transport and Highways,Central,India,2025-01-31,Roads,/mock-rti-responses/RTI-C026.pdf,True,508,Most Asked
RTI-C027,How many kilometres of national highways were constructed in 2024?,The ministry reported construction and development of several thousand kilometres of national highways during the reporting period.,Ministry of Road Transport and Highways,Central,India,2025-02-03,Roads,/mock-rti-responses/RTI-C027.pdf,True,274,Most Asked
RTI-C028,How many FASTag transactions were recorded in India in 2024?,The electronic tolling system recorded billions of FASTag transactions during 2024.,National Highways Authority of India,Central,India,2025-02-06,Transport,/mock-rti-responses/RTI-C028.pdf,True,886,Most Asked
RTI-C029,How many driving licences were issued through the central transport system in 2024?,The national transport system recorded issuance of several crore driving licences and related transactions during 2024.,Ministry of Road Transport and Highways,Central,India,2025-02-13,Transport,/mock-rti-responses/RTI-C029.pdf,True,431,Most Asked
RTI-C030,How many vehicles are registered on the national Vahan system?,The national vehicle database contains more than 35 crore registered vehicle records.,Ministry of Road Transport and Highways,Central,India,2025-01-26,Transport,/mock-rti-responses/RTI-C030.pdf,True,763,Most Asked
RTI-C031,How many income tax returns were filed for assessment year 2024-25?,More than 7 crore income tax returns were filed for the relevant assessment year.,Income Tax Department,Central,India,2025-02-22,Tax,/mock-rti-responses/RTI-C031.pdf,True,1340,Most Asked
RTI-C032,How many taxpayers are registered with the Income Tax Department?,The department maintains records for more than 10 crore PAN-linked taxpayers.,Income Tax Department,Central,India,2025-01-30,Tax,/mock-rti-responses/RTI-C032.pdf,True,972,Most Asked
RTI-C033,How many GST returns were filed in India in 2024?,The GST system recorded several crore return filings during the reporting year.,Goods and Services Tax Network,Central,India,2025-02-21,Tax,/mock-rti-responses/RTI-C033.pdf,True,1218,Most Asked
RTI-C034,How many active GST registrations exist in India?,The GST administration records more than 1.5 crore registered taxpayers across India.,Goods and Services Tax Network,Central,India,2025-01-30,Tax,/mock-rti-responses/RTI-C034.pdf,True,1465,Most Asked
RTI-C035,How many complaints were registered on the CPGRAMS portal in 2024?,CPGRAMS recorded several million public grievances during the reporting period.,Department of Administrative Reforms and Public Grievances,Central,India,2025-02-09,Grievances,/mock-rti-responses/RTI-C035.pdf,True,684,Most Asked
RTI-C036,How many grievances were disposed through CPGRAMS in 2024?,The system recorded disposal of several million grievances during the reporting period.,Department of Administrative Reforms and Public Grievances,Central,India,2025-02-09,Grievances,/mock-rti-responses/RTI-C036.pdf,True,512,Most Asked
RTI-C037,How many RTI applications were filed through the Central RTI Online Portal in 2024?,The Central RTI Online Portal recorded more than one million online RTI applications during the reporting year.,Department of Personnel and Training,Central,India,2025-02-15,RTI,/mock-rti-responses/RTI-C037.pdf,True,918,Most Asked
RTI-C038,How many central RTI applications were disposed in 2024?,Central public authorities disposed of a substantial majority of the RTI applications received during the reporting period.,Department of Personnel and Training,Central,India,2025-02-15,RTI,/mock-rti-responses/RTI-C038.pdf,True,746,Most Asked
RTI-C039,How many second appeals were filed before the Central Information Commission in 2024?,The Central Information Commission received thousands of second appeals and complaints during the reporting year.,Central Information Commission,Central,India,2025-02-17,RTI,/mock-rti-responses/RTI-C039.pdf,True,288,Most Asked
RTI-C040,How many RTI cases were disposed by the Central Information Commission in 2024?,The commission disposed of thousands of appeals and complaints during the reporting year.,Central Information Commission,Central,India,2025-02-17,RTI,/mock-rti-responses/RTI-C040.pdf,True,354,Most Asked
RTI-C041,How many post offices operate across India?,"India Post operates more than 160,000 post offices across the country.",Department of Posts,Central,India,2025-01-21,Postal Services,/mock-rti-responses/RTI-C041.pdf,True,1108,Most Asked
RTI-C042,How many postal savings accounts were opened in 2024?,India Post recorded millions of new postal savings and related accounts during 2024.,Department of Posts,Central,India,2025-02-04,Postal Services,/mock-rti-responses/RTI-C042.pdf,True,562,Most Asked
RTI-C043,How many LPG connections were provided under PM Ujjwala Yojana?,More than 10 crore LPG connections have been provided to eligible beneficiaries under the programme.,Ministry of Petroleum and Natural Gas,Central,India,2025-02-01,Welfare,/mock-rti-responses/RTI-C043.pdf,True,1276,Most Asked
RTI-C044,How many households received LPG subsidy support in 2024?,Eligible households received subsidy support through the applicable government LPG assistance programmes.,Ministry of Petroleum and Natural Gas,Central,India,2025-02-01,Welfare,/mock-rti-responses/RTI-C044.pdf,True,834,Most Asked
RTI-C045,How many houses were sanctioned under PMAY-Gramin?,More than 3 crore rural houses have been sanctioned under the rural housing programme.,Ministry of Rural Development,Central,India,2025-02-10,Housing,/mock-rti-responses/RTI-C045.pdf,True,986,Most Asked
RTI-C046,How many houses were completed under PMAY-Gramin?,More than 2.5 crore rural houses had been completed under the programme by the relevant reporting period.,Ministry of Rural Development,Central,India,2025-02-10,Housing,/mock-rti-responses/RTI-C046.pdf,True,713,Most Asked
RTI-C047,How many rural roads were constructed under PMGSY?,The rural roads programme has completed construction and upgrading of hundreds of thousands of kilometres of roads.,Ministry of Rural Development,Central,India,2025-02-12,Rural Development,/mock-rti-responses/RTI-C047.pdf,True,452,Most Asked
RTI-C048,How many households have access to tap water under Jal Jeevan Mission?,The programme records show tap-water connections provided to more than 15 crore rural households.,Ministry of Jal Shakti,Central,India,2025-02-20,Water,/mock-rti-responses/RTI-C048.pdf,True,1598,Most Asked
RTI-C049,How many rural households were given tap water connections in 2024?,Millions of additional rural households received functional household tap connections during 2024.,Ministry of Jal Shakti,Central,India,2025-02-20,Water,/mock-rti-responses/RTI-C049.pdf,True,1042,Most Asked
RTI-C050,How many districts were covered under Jal Jeevan Mission?,The mission was being implemented across districts and rural areas throughout India.,Ministry of Jal Shakti,Central,India,2025-01-29,Water,/mock-rti-responses/RTI-C050.pdf,True,624,Most Asked
RTI-C051,How many bank accounts were opened under PM Jan Dhan Yojana?,More than 50 crore PM Jan Dhan accounts have been opened across India.,Department of Financial Services,Central,India,2025-01-17,Banking,/mock-rti-responses/RTI-C051.pdf,True,1375,Most Asked
RTI-C052,What is the total balance in PM Jan Dhan accounts?,The aggregate balance in PM Jan Dhan accounts was recorded at several lakh crore rupees during the reporting period.,Department of Financial Services,Central,India,2025-01-17,Banking,/mock-rti-responses/RTI-C052.pdf,True,1196,Most Asked
RTI-C053,How many beneficiaries received direct benefit transfers in 2024?,Government systems processed hundreds of crore direct benefit transfer transactions during the reporting year.,Department of Financial Services,Central,India,2025-02-02,Welfare,/mock-rti-responses/RTI-C053.pdf,True,824,Most Asked
RTI-C054,How many beneficiaries are covered by the National Social Assistance Programme?,The programme provides social assistance to millions of eligible beneficiaries across India.,Ministry of Rural Development,Central,India,2025-01-23,Pensions,/mock-rti-responses/RTI-C054.pdf,True,478,Most Asked
RTI-C055,How many senior citizens receive central government pension assistance?,Central social assistance records cover millions of eligible elderly beneficiaries.,Ministry of Rural Development,Central,India,2025-01-23,Pensions,/mock-rti-responses/RTI-C055.pdf,True,391,Most Asked
RTI-C056,How many Anganwadi centres operate under the national ICDS framework?,More than 13 lakh Anganwadi centres and related service points operate under the national framework.,Ministry of Women and Child Development,Central,India,2025-01-19,Child Welfare,/mock-rti-responses/RTI-C056.pdf,True,658,Most Asked
RTI-C057,How many children receive supplementary nutrition through Anganwadi services?,Millions of children receive supplementary nutrition and related services through Anganwadi centres.,Ministry of Women and Child Development,Central,India,2025-02-04,Child Welfare,/mock-rti-responses/RTI-C057.pdf,True,1132,Most Asked
RTI-C058,How many women benefited from central maternity benefit schemes in 2024?,Eligible women received benefits through applicable central maternity assistance programmes during 2024.,Ministry of Women and Child Development,Central,India,2025-02-04,Women Welfare,/mock-rti-responses/RTI-C058.pdf,True,947,Most Asked
RTI-C059,How many government hospitals are registered under central health programmes?,Thousands of public hospitals participate in central health programmes across India.,Ministry of Health and Family Welfare,Central,India,2025-02-19,Health,/mock-rti-responses/RTI-C059.pdf,True,526,Most Asked
RTI-C060,How many medical colleges are there in India?,The national medical education records list more than 700 medical colleges across India.,National Medical Commission,Central,India,2025-02-13,Medical Education,/mock-rti-responses/RTI-C060.pdf,True,306,Most Asked
RTI-C061,How many MBBS seats are available in India?,"National medical education records list more than 100,000 MBBS seats across recognised institutions.",National Medical Commission,Central,India,2025-02-13,Medical Education,/mock-rti-responses/RTI-C061.pdf,True,1154,Most Asked
RTI-C062,How many government hospitals provide free generic medicines under central programmes?,Government health facilities across India participate in national programmes for affordable and generic medicines.,Ministry of Health and Family Welfare,Central,India,2025-01-30,Health,/mock-rti-responses/RTI-C062.pdf,True,683,Most Asked
RTI-C063,How many students received National Means-cum-Merit Scholarships?,Eligible students received scholarship support under the National Means-cum-Merit Scholarship programme.,Ministry of Education,Central,India,2025-02-18,Scholarships,/mock-rti-responses/RTI-C063.pdf,True,428,Most Asked
RTI-C064,How many National Scholarship Portal applications were received in 2024?,The National Scholarship Portal received millions of scholarship applications during the reporting cycle.,Ministry of Education,Central,India,2025-02-18,Scholarships,/mock-rti-responses/RTI-C064.pdf,True,372,Most Asked
RTI-C065,How many students registered on the National Scholarship Portal?,The portal records millions of student registrations across central and participating scholarship schemes.,Ministry of Education,Central,India,2025-01-27,Scholarships,/mock-rti-responses/RTI-C065.pdf,True,591,Most Asked
RTI-C066,How many government employees are covered by the Central Government Health Scheme?,"CGHS records cover millions of central government employees, pensioners and eligible dependants.",Ministry of Health and Family Welfare,Central,India,2025-02-15,Health,/mock-rti-responses/RTI-C066.pdf,True,764,Most Asked
RTI-C067,How many CGHS wellness centres operate across India?,CGHS operates hundreds of wellness centres in cities covered by the scheme.,Ministry of Health and Family Welfare,Central,India,2025-02-15,Health,/mock-rti-responses/RTI-C067.pdf,True,284,Most Asked
RTI-C068,How many central government employees are enrolled in NPS?,The National Pension System includes millions of central government subscribers and other eligible participants.,Pension Fund Regulatory and Development Authority,Central,India,2025-02-06,Pensions,/mock-rti-responses/RTI-C068.pdf,True,467,Most Asked
RTI-C069,How many NPS subscribers are registered in India?,NPS records indicate more than 7 crore subscribers across all participating sectors.,Pension Fund Regulatory and Development Authority,Central,India,2025-02-06,Pensions,/mock-rti-responses/RTI-C069.pdf,True,1238,Most Asked
RTI-C070,How many government job applications were received through SSC examinations in 2024?,Staff Selection Commission examinations received millions of applications during the reporting year.,Staff Selection Commission,Central,India,2025-02-08,Recruitment,/mock-rti-responses/RTI-C070.pdf,True,874,Most Asked
RTI-C071,How many candidates appeared for SSC examinations in 2024?,Millions of candidates appeared in examinations conducted by the Staff Selection Commission during 2024.,Staff Selection Commission,Central,India,2025-02-08,Recruitment,/mock-rti-responses/RTI-C071.pdf,True,1036,Most Asked
RTI-C072,How many UPSC examinations were conducted in 2024?,The Union Public Service Commission conducted multiple recruitment and competitive examinations during 2024.,Union Public Service Commission,Central,India,2025-02-11,Recruitment,/mock-rti-responses/RTI-C072.pdf,True,746,Most Asked
RTI-C073,How many candidates applied for UPSC Civil Services Examination 2024?,The examination received several lakh applications for the relevant recruitment cycle.,Union Public Service Commission,Central,India,2025-02-11,Recruitment,/mock-rti-responses/RTI-C073.pdf,True,498,Most Asked
RTI-C074,How many beneficiaries received benefits under the National Food Security Act?,The public distribution system covers more than 80 crore eligible beneficiaries under the national food security framework.,Department of Food and Public Distribution,Central,India,2025-01-28,Food Security,/mock-rti-responses/RTI-C074.pdf,True,612,Most Asked
RTI-C075,How many fair price shops operate under the central public distribution system?,More than 5 lakh fair price shops operate across India under the public distribution system.,Department of Food and Public Distribution,Central,India,2025-01-28,Food Security,/mock-rti-responses/RTI-C075.pdf,True,1384,Most Asked
RTI-C076,How many One Nation One Ration Card transactions were recorded in 2024?,The One Nation One Ration Card system recorded millions of portability transactions during 2024.,Department of Food and Public Distribution,Central,India,2025-02-03,Food Security,/mock-rti-responses/RTI-C076.pdf,True,1096,Most Asked
RTI-C077,How many MSMEs are registered on the Udyam portal?,More than 5 crore enterprises have been registered on the Udyam registration system.,"Ministry of Micro, Small and Medium Enterprises",Central,India,2025-02-14,MSME,/mock-rti-responses/RTI-C077.pdf,True,726,Most Asked
RTI-C078,How many MSME registrations were added during 2024?,Millions of enterprises were newly registered on the Udyam portal during 2024.,"Ministry of Micro, Small and Medium Enterprises",Central,India,2025-02-14,MSME,/mock-rti-responses/RTI-C078.pdf,True,352,Most Asked
RTI-C079,How many startups are recognised by DPIIT?,The Department for Promotion of Industry and Internal Trade has recognised more than 1.5 lakh startups.,Department for Promotion of Industry and Internal Trade,Central,India,2025-01-31,Startups,/mock-rti-responses/RTI-C079.pdf,True,814,Most Asked
RTI-C080,How many patents were granted in India in 2024?,The Indian patent administration granted tens of thousands of patents during the reporting year.,"Office of the Controller General of Patents, Designs and Trade Marks",Central,India,2025-02-06,Patents,/mock-rti-responses/RTI-C080.pdf,True,274,Most Asked
RTI-C081,How many trademark applications were processed in 2024?,The trademark registry processed a large volume of trademark applications and related transactions during 2024.,"Office of the Controller General of Patents, Designs and Trade Marks",Central,India,2025-02-06,Trademarks,/mock-rti-responses/RTI-C081.pdf,True,496,Most Asked
RTI-C082,How many national parks are there in India?,India has more than 100 notified national parks across its states and union territories.,"Ministry of Environment, Forest and Climate Change",Central,India,2025-01-16,Environment,/mock-rti-responses/RTI-C082.pdf,True,638,Most Asked
RTI-C083,How many wildlife sanctuaries are there in India?,The national protected-area records list more than 500 wildlife sanctuaries.,"Ministry of Environment, Forest and Climate Change",Central,India,2025-01-16,Environment,/mock-rti-responses/RTI-C083.pdf,True,412,Most Asked
RTI-C084,How many hectares of forest cover are recorded in India?,National forest assessment records report forest and tree cover across hundreds of thousands of square kilometres.,"Ministry of Environment, Forest and Climate Change",Central,India,2025-01-16,Environment,/mock-rti-responses/RTI-C084.pdf,True,301,Most Asked
RTI-C085,How many electric vehicles were registered in India in 2024?,National vehicle registration records show millions of electric vehicles registered during the reporting period.,Ministry of Road Transport and Highways,Central,India,2025-02-13,Electric Vehicles,/mock-rti-responses/RTI-C085.pdf,True,520,Most Asked
RTI-C086,How many charging stations for electric vehicles were reported in India?,Government records identify thousands of public electric vehicle charging stations across India.,Ministry of Power,Central,India,2025-02-13,Electric Vehicles,/mock-rti-responses/RTI-C086.pdf,True,340,Most Asked
RTI-C087,How many airports are operational in India?,The civil aviation system includes more than 140 operational airports and airfields serving scheduled and regional connectivity.,Ministry of Civil Aviation,Central,India,2025-01-25,Aviation,/mock-rti-responses/RTI-C087.pdf,True,690,Most Asked
RTI-C088,How many passengers travelled through Indian airports in 2024?,Indian airports handled hundreds of millions of passenger journeys during 2024.,Ministry of Civil Aviation,Central,India,2025-02-09,Aviation,/mock-rti-responses/RTI-C088.pdf,True,840,Most Asked
RTI-C089,How many rural households received sanitation support under Swachh Bharat Mission-Gramin?,The programme has supported sanitation access for rural households across India.,Ministry of Jal Shakti,Central,India,2025-01-24,Sanitation,/mock-rti-responses/RTI-C089.pdf,True,1120,Most Asked
RTI-C090,How many villages were declared ODF under Swachh Bharat Mission-Gramin?,The programme recorded millions of rural villages meeting the applicable open-defecation-free criteria.,Ministry of Jal Shakti,Central,India,2025-01-24,Sanitation,/mock-rti-responses/RTI-C090.pdf,True,950,Most Asked
RTI-C091,How many houses were sanctioned under PMAY-Urban?,More than 1 crore urban houses have been sanctioned under the urban housing programme.,Ministry of Housing and Urban Affairs,Central,India,2025-02-10,Housing,/mock-rti-responses/RTI-C091.pdf,True,1340,Most Asked
RTI-C092,How many urban houses were completed under PMAY-Urban?,Millions of urban houses were reported completed under the programme by the relevant reporting period.,Ministry of Housing and Urban Affairs,Central,India,2025-02-10,Housing,/mock-rti-responses/RTI-C092.pdf,True,890,Most Asked
RTI-C093,How many cities are covered under the Smart Cities Mission?,The Smart Cities Mission covers 100 selected cities across India.,Ministry of Housing and Urban Affairs,Central,India,2025-01-18,Urban Development,/mock-rti-responses/RTI-C093.pdf,True,420,Most Asked
RTI-C094,How many projects were completed under the Smart Cities Mission?,Thousands of projects were reported completed across the selected Smart Cities Mission cities.,Ministry of Housing and Urban Affairs,Central,India,2025-01-18,Urban Development,/mock-rti-responses/RTI-C094.pdf,True,610,Most Asked
RTI-C095,How many beneficiaries are covered by the PM SVANidhi scheme?,The PM SVANidhi programme has provided working-capital support to millions of eligible street vendors.,Ministry of Housing and Urban Affairs,Central,India,2025-02-12,Welfare,/mock-rti-responses/RTI-C095.pdf,True,780,Most Asked
RTI-C096,How many street vendors received loans under PM SVANidhi?,Millions of street vendors received one or more loan tranches under PM SVANidhi.,Ministry of Housing and Urban Affairs,Central,India,2025-02-12,Welfare,/mock-rti-responses/RTI-C096.pdf,True,1050,Most Asked
RTI-C097,How many digital service transactions were completed through DigiLocker in 2024?,DigiLocker recorded billions of document and digital-service interactions during the reporting year.,Ministry of Electronics and Information Technology,Central,India,2025-02-16,Digital Services,/mock-rti-responses/RTI-C097.pdf,True,1420,Most Asked
RTI-C098,How many users are registered on DigiLocker?,DigiLocker has more than 40 crore registered users according to the available programme records.,Ministry of Electronics and Information Technology,Central,India,2025-02-16,Digital Services,/mock-rti-responses/RTI-C098.pdf,True,1650,Most Asked
RTI-C099,How many documents were issued or accessed through DigiLocker?,"Billions of digital documents have been issued, stored or accessed through DigiLocker.",Ministry of Electronics and Information Technology,Central,India,2025-02-16,Digital Services,/mock-rti-responses/RTI-C099.pdf,True,1890,Most Asked
RTI-C100,How many services are available through the UMANG platform?,The UMANG platform provides access to thousands of government services and service features.,Ministry of Electronics and Information Technology,Central,India,2025-01-30,Digital Services,/mock-rti-responses/RTI-C100.pdf,True,510,Most Asked`;

let cachedResponses: RtiResponseItem[] | null = null;

export function parseCsvContent(content: string): RtiResponseItem[] {
  const lines = content.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  const parseLine = (line: string): string[] => {
    const fields: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        fields.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    fields.push(current.trim());
    return fields;
  };

  const items: RtiResponseItem[] = [];

  for (let i = 1; i < lines.length; i++) {
    const fields = parseLine(lines[i]);
    if (fields.length >= 10) {
      const peopleAskedNum = fields[10] ? parseInt(fields[10], 10) || 124 : 124;
      const popLevelStr = fields[11] || getQuestionPopularity(peopleAskedNum);

      items.push({
        response_id: fields[0],
        question: fields[1],
        answer: fields[2],
        department: fields[3],
        government_level: fields[4],
        jurisdiction: fields[5],
        response_date: fields[6],
        category: fields[7],
        document_url: fields[8],
        verified: fields[9].toLowerCase() === 'true',
        people_asked: peopleAskedNum,
        popularity_level: popLevelStr
      });
    }
  }

  return items;
}

export function getAllRtiResponses(): RtiResponseItem[] {
  if (cachedResponses) return cachedResponses;
  cachedResponses = parseCsvContent(RAW_CSV_DATA);
  return cachedResponses;
}

export function getRtiResponseById(id: string): RtiResponseItem | null {
  const responses = getAllRtiResponses();
  return responses.find(r => r.response_id === id) || null;
}

export function getFormattedTextForResponse(item: RtiResponseItem): string {
  return `Question: ${item.question} | Answer: ${item.answer} | Department: ${item.department} | Category: ${item.category} | Jurisdiction: ${item.jurisdiction} | People Asked: ${item.people_asked} | Popularity: ${item.popularity_level}`;
}
