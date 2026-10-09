I have a system that uses ts, typeorm, mssql.
The system contains multiple entities:


Device 
{
	Id: string;
	Name: string;
	Description: string;
	mandalabId?: number;
	projectId?: string;
	Creator?: string;
	claimedTime?: Date;
	Outlets: outlet[];
	serialSwitchPort: SerialSwitchPort;
Centers: center[];
Ports: DevicePorts[]; 
	isPrivate: boolean;
	Tags: Tag[];
}

OfficeSwitchType
{
	Mikrotik = ‘mikrotik’
}

OfficeSwitch
{
	Id: string;
	Description: string;
	mandalabId?: number;
	Name: string;
	Type: OfficeSwitchType;
	Ip: string;
	Mac: string;
	Owner: string;
	Ports: OfficeSwitchPort[];
	Centers: center[];
}

DcSwitchType
{
	Lanner = ‘lanner’
}








DeviceSwitch
{
	Id: string;
	Description: string;
	mandalabId?: number;
	Name: string;
	Type: DcSwitchType;
	Ip: string;
	zoneId: string;
	Zone: Zone;
	Ports: dcSwitchPort[];
}

SerialSwitchType
{
	Mrv = ‘mrv’,
	Ts = ‘ts’
}

serialSwitch
{
	Id: string;
	Description: string;
	mandalabId?: number;
	Hostname: string;
	Type: SerialSwitchType;
	zoneId: string;
	Zone: Zone;
	Ports: SerialSwitchPort[];
}
Outlet
{
Id: string;
outletNumber: number;
createionDate: Date;
pduId: string;
deviceId?: string;
}
Zone
{
	Id: string;
	Hostname: string;
	siteId: string;
	Description: string;
}
Center
{
	Id: string;
	Name: string;
}


Site
{
	Id: string;
	Name: string;
}
PowerDistributionUnit
{
	Id: string;
	Hostname: string;
	Description: string;
	mandalabId: number;
	outletsAmount: number;
	zoneId: string;
	Zone: Zone;
	Outlets: outlet[];
}
DevicePort
{
	deviceId: string;
	Name: string;
	portNumber: number;
	Creator?: string;
	connectedTime?: Date;
	macAnnotation?: string;
	officeSwitchPort?: OfficeSwitchPort;
	dcSwitchPort?: DcSwitchPort;
	Network: Network;
{
DcSwitchPort
{
	RJ45 = ‘rj45’
}
DcSwitchPort
{
	Type: DcSwitchPortType;
devicePortId: string;
	dcSwitch: DcSwitch;
{
OfficeSwitchPort
{
	RJ45 = ‘rj45’,
	SFP = ‘sfp’
}
OfficeSwitchPort
{
	Type: OfficeSwitchPort;
devicePortId: string;
	officeSwitch: OfficeSwitch;
{
SerialSwitchPortType
{
	Serial= ‘serial’
}
SerialSwitchPort
{
	Type: SerialSwitchPort;
serialSwitchSpeed: number;
deviceId: string;
	serialSwitch: SerialSwitch;
{

Role
{
	Viewer = 0,
	Developer = 1,
Admin = 2
SysAdmin = 3
{
objectType
{
	LdapGroup = 1,
	User = 0
}
Permission
{
	Id: string;
	objectName: string;
	projectId: string;
	Role: Role;
	objectType: ObjectType;
}
Project
{
	Id: string;
	Creator: string;
	zoneId?: stringl
}

I want to create a UI in my system like netbox that you just created an artifact for, but i don’t want all of the feature, i will list the ones i do want, Use the entities i provided, you may add new ones, don’t generate the code yet, generate me an artifact of what you are about to do:
- visual racks that are in sites that contain all of the devices and switches, viewable, draggble and permission managed by my permissions (you can assume we have a function that returns all of the thing you are allowed to view as an individual user), i want that if i dont have the permission for a device i still see it in the rack but i just see the owner / center.
Tags and addresses and annotations of devices
Devices which are not connected to a rack, let’s say to an office switch or nothing.
Device types
Pdu’s
Add new devices from device types or from nothing, and edit them (you can just create the function and add a demo api call to my backend)
Add racks
Manage permission in sites (not all users can see all racks/sites, admins of a device/rack can give permission to view to other users/groups
Searching and filtering by tags/network/name/ip…
Dashboard that shows data and statistics for the user
Show connection between switches and devices based on the ports
Show what device connects to what network based on its ports
Show port maps, i.e port number 1 in the switch to Device X


Feel free to add anything you see fit to the artifact in a spererate section, if you have questions about my backend ask me
